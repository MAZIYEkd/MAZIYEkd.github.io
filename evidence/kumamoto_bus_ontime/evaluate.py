"""
Works out the delays of kumamoto-bus-ontime a second time, with none of its code.

The project turns the operators' GTFS Realtime messages into one row per trip and stop
with SQL. This script reads the same messages with Google's Protobuf bindings and the
same timetables with Python's csv module, takes each delay as "recorded passing time
minus timetable", and compares it with the row that the project wrote.

    pip install gtfs-realtime-bindings duckdb
    git clone https://github.com/MAZIYEkd/kumamoto-bus-ontime && cd kumamoto-bus-ontime
    make .venv && .venv/bin/busontime local SNAPSHOTS --timetables TIMETABLES --no-serve
    python evaluate.py SNAPSHOTS TIMETABLES data/tables/stop_events/date=2027-01-01.parquet

SNAPSHOTS holds {operator}_trip_update_{UTC time}.bin.gz files from
https://km.bus-vision.jp/realtime/{operator}_trip_update.bin, TIMETABLES the operators'
{operator}.zip (links in the repository). Data: CC BY 4.0, the four operators.
"""

import csv
import gzip
import io
import json
import sys
import zipfile
from datetime import datetime, timedelta, timezone
from pathlib import Path

import duckdb
from google.transit import gtfs_realtime_pb2 as rt

JST = timezone(timedelta(hours=9))
snapshots, timetables, table = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]


def seconds(clock: str) -> int:
    h, m, s = clock.split(":")
    return int(h) * 3600 + int(m) * 60 + int(s)


due: dict[tuple, int] = {}
for archive in timetables.glob("*.zip"):
    with zipfile.ZipFile(archive) as z, z.open("stop_times.txt") as f:
        for row in csv.DictReader(io.TextIOWrapper(f, "utf-8-sig")):
            due[archive.stem, row["trip_id"], int(row["stop_sequence"])] = seconds(
                row["departure_time"] or row["arrival_time"]
            )

# The last thing the feed said about each stop that a bus had already passed
last: dict[tuple, tuple[int, int]] = {}
polls = negative = 0
files = sorted(snapshots.glob("*_trip_update_*.bin.gz"), key=lambda p: p.name.rsplit("_", 1)[1])
for path in files:
    op = path.name.split("_")[0]
    message = rt.FeedMessage()
    message.ParseFromString(gzip.decompress(path.read_bytes()))
    polls += op == "toshibus"
    for entity in message.entity:
        update = entity.trip_update
        day = update.trip.start_date
        for stop in update.stop_time_update:
            event = stop.departure if stop.HasField("departure") else stop.arrival
            if not event.time or event.uncertainty:
                continue
            negative += event.delay < 0
            last[day, op, update.trip.trip_id, stop.stop_sequence] = (event.time, event.delay)

day = Path(table).stem.split("=")[1]
midnight = int(datetime.fromisoformat(day).replace(tzinfo=JST).timestamp())
rows = duckdb.sql(
    f"select op, trip_id, seq, source, late_s from '{table}' where source in ('feed', 'feed_0', 'vehicle', 'shared')"
).fetchall()

compared = different = missing = zero = early = early_minute = 0
late5, lateness = 0, []
for op, trip, seq, source, late in rows:
    key = (day.replace("-", ""), op, trip, seq)
    if key not in last or key[1:] not in due:
        missing += 1
        continue
    mine = last[key][0] - (midnight + due[key[1:]])
    if source == "shared":
        compared += 1
        different += mine != last[key][1]
        continue
    compared += 1
    # Where the positions prove an early departure, the feed itself says 0.
    different += mine != (0 if source == "vehicle" else late)
    zero += mine == 0
    early += source == "vehicle"
    early_minute += source == "vehicle" and late <= -60
    lateness.append(late)
    late5 += late >= 300

lateness.sort()
print(
    json.dumps(
        {
            "polls": polls,
            "negative_delays": negative,
            "passings": len(lateness),
            "trips": len({(r[0], r[1]) for r in rows if r[3] != "shared"}),
            "median_late_min": round(lateness[len(lateness) // 2] / 60, 1),
            "share_late_5_min_pct": round(100 * late5 / len(lateness), 1),
            "exactly_zero": zero,
            "proven_early": early,
            "proven_early_by_1_min": early_minute,
            "recomputed": {"passings": compared, "different": different, "not_found": missing},
        },
        indent=2,
    )
)
