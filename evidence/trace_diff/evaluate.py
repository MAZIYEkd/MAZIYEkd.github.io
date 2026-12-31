#!/usr/bin/env python3
"""Check trace-diff against an independent brute-force oracle and on public traces it was not written against.

Usage (standard library only, Python >= 3.10, under a minute on four cores plus a 400 MB download):

    git clone https://github.com/MAZIYEkd/trace-diff /tmp/trace-diff
    python3 -I evaluate.py --repo /tmp/trace-diff --data /tmp/trace_diff_data --out results.json

Missing traces are downloaded into --data from commit-pinned URLs and checked against the SHA-256 in
sources.json. Keep --data outside any repository. Trace content is only ever parsed as JSON; none of
it is executed, and only counts and file names are written to --out.

Protocol, fixed before the first run. The oracle was written from the README's definitions before
trace_diff/analyze.py was read:
  1. Random trees. 2,000 trees whose children lie inside their parent and 2,000 whose children may
     start before or end after it (asynchronous work). 1 to 30 spans, whole-millisecond times, seed
     20261231. Every tree goes through the parser twice, as OTLP JSON with 19-digit timestamps and as
     flat JSON.
       self time      count the milliseconds of a span in which none of its direct children runs
       critical path  segments must add up to the wall time, be contiguous, and each millisecond must
                      belong to a running span with no running child; walking backward, the path may
                      only leave a span where that span starts (README: "latest finishing child")
     Critical-path rules are required of the first group. For the second the README gives no rule for
     children outside their parent, so the result is reported, not judged.
  2. Precision. 10,000 spans with random nanosecond times after 2025-01-01, tool against exact
     integers, next to the naive float(ns) / 1e6 subtraction.
  3. Public traces. All files that sources.json lists. They were chosen by path only: whole fixture
     directories, except Chrome DevTools, where every 7th file in name order was taken, without exact
     duplicates. A file is in scope if it has a top-level "resourceSpans" or holds Chrome events
     ("ph"). In-scope files that are not strict JSON count as failures. Span count, wall time and summed self time are compared with this
     script's own reader (exact decimals, parent = innermost enclosing span on the same thread).
     180 seconds per file.
  4. Bundled samples. Wall times recomputed with this script's own reader. The samples are written by
     hand, so this checks arithmetic and says nothing about real systems.

Added after the first run, which stopped on a crash inside trace_diff/analyze.py: crashes are counted
instead of ending the run, and after reading that file two checks were added, 2,000 nested trees with
depends_on edges between siblings (required: the path adds up to the wall time) and the minimal
inputs in MINIMAL_CASES. The limit per file was raised from 60 to 180 seconds, so that the largest files do not
pass or fail with the load of the machine, and self time is also reported for the files on which both
readers see the same spans. No other rule above was changed.

The bugs found this way were then fixed in trace-diff, and the unchanged script was run again on the
same inputs. results.json holds that second run, first_run.json the first. The files that exposed the
bugs also confirm the fixes, so the second run is a regression check and not a test on unseen data.
"""
from __future__ import annotations

import argparse
import concurrent.futures
import datetime
import gzip
import hashlib
import json
import os
import platform
import random
import re
import signal
import statistics
import subprocess
import sys
import time
import urllib.request
from collections import Counter, defaultdict
from decimal import Decimal
from pathlib import Path

HERE = Path(__file__).resolve().parent
EPOCH_NS = 1_735_689_600_000_000_000  # 2025-01-01T00:00:00Z
SEED = 20261231
TREES = 2000
TIMEOUT_S = 180


# ---------------------------------------------------------------- 1. random trees

def random_tree(rng: random.Random, overhang: bool = False) -> list[tuple[str, str | None, int, int]]:
    """Spans as (id, parent, start_ms, end_ms); the first one is the root."""
    total = rng.randint(1, 120)
    spans: list[tuple[str, str | None, int, int]] = [("s0", None, 0, total)]
    for i in range(1, rng.randint(1, 30)):
        pid, _, ps, pe = rng.choice(spans)
        if overhang:
            start = rng.randint(max(0, ps - 15), pe + 15)
            end = start + rng.randint(0, 40)
        else:
            start = rng.randint(ps, pe)
            end = rng.randint(start, pe)
        spans.append((f"s{i}", pid, start, end))
    rng.shuffle(spans)
    return spans


def as_otlp(spans) -> dict:
    return {"resourceSpans": [{"resource": {"attributes": []}, "scopeSpans": [{"spans": [
        {"traceId": "0" * 32, "spanId": i, "parentSpanId": p or "", "name": i,
         "startTimeUnixNano": str(EPOCH_NS + s * 1_000_000), "endTimeUnixNano": str(EPOCH_NS + e * 1_000_000)}
        for i, p, s, e in spans]}]}]}


def as_flat(spans) -> list:
    return [{"id": i, "parentId": p, "name": i, "service": "x", "startMs": s, "durationMs": e - s}
            for i, p, s, e in spans]


def oracle_self(spans) -> dict[str, int]:
    kids = defaultdict(set)
    for _, p, s, e in spans:
        if p is not None:
            kids[p].update(range(s, e))
    return {i: len(set(range(s, e)) - kids[i]) for i, _, s, e in spans}


def path_errors(spans, segments, shift: int) -> list[str]:
    """Every rule from the module docstring that a critical path breaks, checked millisecond by millisecond."""
    info = {i: (p, s, e) for i, p, s, e in spans}
    kids = defaultdict(list)
    for i, p, _, _ in spans:
        kids[p].append(i)
    lo, hi = min(s for _, _, s, _ in spans), max(e for _, _, _, e in spans)
    errors = set()
    segs = sorted((round(g.start_ms) + shift, round(g.end_ms) + shift, g.span_id) for g in segments)
    if abs(sum(g.end_ms - g.start_ms for g in segments) - (hi - lo)) > 1e-6:
        errors.add("sum differs from wall")
    if hi > lo and (not segs or segs[0][0] != lo or segs[-1][1] != hi or any(a[1] != b[0] for a, b in zip(segs, segs[1:]))):
        errors.add("gap or overlap")
    owner = {}
    for s, e, i in segs:
        for t in range(s, e):
            owner[t] = i

    def runs(i, t):
        return info[i][1] <= t < info[i][2]

    later: list[str] = []
    for t in range(hi - 1, lo - 1, -1):
        i = owner.get(t)
        if i is None:
            later = []
            continue
        if not runs(i, t):
            errors.add("owner not running")
        if any(runs(k, t) for k in kids[i]):
            errors.add("a child of the owner is running")
        chain = [i]
        while info[chain[-1]][0] is not None:
            chain.append(info[chain[-1]][0])
        if any(runs(j, t) and j not in chain for j in later):
            errors.add("left a span before its start")
        later = chain
    return sorted(errors)


def check_trees(td, overhang: bool) -> dict:
    rng = random.Random(SEED + overhang)
    out = {"trees": TREES, "spans": 0, "crashes": Counter(), "self_time_checks": 0, "self_time_mismatches": 0, "wall_mismatches": 0,
           "critical_path_checks": 0, "critical_path_equals_wall": 0, "critical_path_equals_time_with_any_span_running": 0,
           "critical_path_rule_breaks": Counter(),
           "examples": []}
    for n in range(TREES):
        spans = random_tree(rng, overhang)
        out["spans"] += len(spans)
        want = oracle_self(spans)
        lo, hi = min(s[2] for s in spans), max(s[3] for s in spans)
        for form, payload in (("otlp", as_otlp(spans)), ("flat", as_flat(spans))):
            try:
                result = td.analyze_trace(td.parse_trace(payload, form))
            except Exception as exc:  # a crash is a result
                out["crashes"][f"{type(exc).__name__}: {exc}"] += 1
                continue
            bad = [i for i in want if abs(result.span_self_ms[i] - want[i]) > 1e-6]
            out["self_time_checks"] += len(want)
            out["self_time_mismatches"] += len(bad)
            out["wall_mismatches"] += abs(result.wall_ms - (hi - lo)) > 1e-6
            out["critical_path_checks"] += 1
            segs = result.critical_path.segments
            length = sum(g.end_ms - g.start_ms for g in segs)
            out["critical_path_equals_wall"] += abs(length - (hi - lo)) <= 1e-6
            out["critical_path_equals_time_with_any_span_running"] += abs(length - union([(s, e) for _, _, s, e in spans])) <= 1e-6
            errors = path_errors(spans, segs, lo - round(result.trace_start_ms))
            out["critical_path_rule_breaks"].update(errors)
            if (bad or errors) and len(out["examples"]) < 3 and len(spans) <= 5:
                out["examples"].append({"tree": n, "format": form, "errors": errors, "self_time_wrong": bad,
                                        "spans": spans, "segments": [(g.span_id, g.start_ms, g.end_ms) for g in segs]})
    out["critical_path_rule_breaks"] = dict(out["critical_path_rule_breaks"])
    out["crashes"] = dict(out["crashes"])
    return out


def check_depends_on(td) -> dict:
    """Nested trees in which some spans declare depends_on on an earlier sibling. Added after the first run."""
    rng = random.Random(SEED + 2)
    out = {"trees_with_an_edge": 0, "critical_path_equals_wall": 0, "path_shorter_than_wall": 0, "path_longer_than_wall": 0}
    shares = []
    while out["trees_with_an_edge"] < TREES:
        spans = random_tree(rng)
        rows, edges = as_flat(spans), 0
        for row, (i, p, s, _) in zip(rows, spans):
            before = [j for j, q, _, e in spans if q == p and j != i and e <= s and p is not None]
            if before and rng.random() < 0.5:
                row["dependsOn"], edges = [rng.choice(before)], edges + 1
        if not edges:
            continue
        out["trees_with_an_edge"] += 1
        wall = max(s[3] for s in spans)
        share = sum(g.duration_ms for g in td.analyze_trace(td.parse_trace(rows)).critical_path.segments) / wall
        shares.append(share)
        out["critical_path_equals_wall"] += abs(share - 1) < 1e-9
        out["path_shorter_than_wall"] += share < 1 - 1e-9
        out["path_longer_than_wall"] += share > 1 + 1e-9
    out["smallest_share_of_wall"] = round(min(shares), 3)
    return out


def span(i, start, dur, parent=None, **more):
    return {"id": i, "name": i, "parentId": parent, "startMs": start, "durationMs": dur, **more}


MINIMAL_CASES = {
    "gap before a depends_on predecessor is lost": (
        "critical path 100 ms", [span("p", 0, 100), span("a", 0, 40, "p"), span("b", 60, 40, "p", dependsOn=["a"])]),
    "two Chrome events that share an id": (
        "2 spans, wall 3 ms", [{"ph": "X", "pid": 1, "tid": 1, "name": n, "ts": t, "dur": 1000, "id": "0x1"} for n, t in (("a", 0), ("b", 2000))]),
    "zero-length span after everything else": (
        "2 spans, wall 5 ms", [span("a", 0, 1), span("b", 5, 0)]),
    "1,100 levels of nesting": (
        "critical path 2200 ms", [span(f"s{i}", i, 2 * (1100 - i), f"s{i - 1}" if i else None) for i in range(1100)]),
}


def run_minimal(td) -> dict:
    out = {}
    for title, (expected, doc) in MINIMAL_CASES.items():
        try:
            r = td.analyze_trace(td.parse_trace(doc))
            got = f"{r.span_count} spans, wall {r.wall_ms:g} ms, critical path {r.critical_path.total_ms:g} ms"
        except Exception as exc:  # a crash is a result
            got = f"{type(exc).__name__}: {str(exc)[:80]}"
        out[title] = {"expected": expected, "got": got}
    return out


# ---------------------------------------------------------------- 2. nanosecond precision

def check_precision(td) -> dict:
    rng = random.Random(SEED)
    rows = [("root", None, 0, 10**10)]
    for i in range(10_000):
        start = rng.randrange(0, 10**10 - 10**7)
        rows.append((f"n{i}", "root", start, start + rng.randrange(1, 10**7)))
    payload = {"resourceSpans": [{"scopeSpans": [{"spans": [
        {"spanId": i, "parentSpanId": p or "", "name": i, "startTimeUnixNano": str(EPOCH_NS + s),
         "endTimeUnixNano": str(EPOCH_NS + e)} for i, p, s, e in rows]}]}]}
    got = {s.id: s for s in td.parse_trace(payload, "p").spans}
    tool, naive = [], []
    for i, _, s, e in rows[1:]:
        tool.append(abs(got[i].duration_ms * 1e6 - (e - s)))
        naive.append(abs((float(EPOCH_NS + e) / 1e6 - float(EPOCH_NS + s) / 1e6) * 1e6 - (e - s)))
    return {"spans": len(tool), "tool_max_error_ns": round(max(tool), 6), "naive_float_max_error_ns": round(max(naive), 1),
            "naive_float_median_error_ns": round(statistics.median(naive), 1),
            "note": "Naive float subtraction is wrong by less than half a microsecond, so exact integers only matter for very short spans."}


# ---------------------------------------------------------------- 3. public traces

def fetch(src: dict, data: Path) -> bytes:
    path = data / (src["repo"].replace("/", "__") + "__" + src["path"].replace("/", "__"))
    if not path.exists():
        url = f"https://raw.githubusercontent.com/{src['repo']}/{src['commit']}/{urllib.request.quote(src['path'])}"
        with urllib.request.urlopen(src.get("url") or url, timeout=120) as resp:
            blob = resp.read()
        tmp = path.with_name(path.name + ".part")
        tmp.write_bytes(blob)
        tmp.rename(path)
    blob = path.read_bytes()
    if hashlib.sha256(blob).hexdigest() != src["sha256"]:
        sys.exit(f"SHA-256 mismatch for {path}")
    return gzip.decompress(blob) if blob[:2] == b"\x1f\x8b" else blob


def union(intervals: list[tuple[int, int]]) -> int:
    total, end = 0, None
    for s, e in sorted(intervals):
        if end is None or s > end:
            total, end = total + e - s, e
        elif e > end:
            total, end = total + e - end, e
    return total


def total_self(spans: list[tuple[str, str | None, int, int]]) -> int:
    kids = defaultdict(list)
    bounds = {i: (s, e) for i, _, s, e in spans}
    for i, p, s, e in spans:
        if p in bounds and p != i:
            ps, pe = bounds[p]
            if min(e, pe) > max(s, ps):
                kids[p].append((max(s, ps), min(e, pe)))
    return sum(e - s - union(kids[i]) for i, _, s, e in spans)


def read_otlp(doc) -> tuple[list, dict]:
    spans, info = [], Counter()
    for rs in doc.get("resourceSpans") or []:
        for ss in rs.get("scopeSpans") or rs.get("instrumentationLibrarySpans") or []:
            for sp in ss.get("spans") or []:
                s, e = int(sp.get("startTimeUnixNano") or 0), int(sp.get("endTimeUnixNano") or 0)
                info["end_before_start"] += e < s
                spans.append((sp.get("spanId"), sp.get("parentSpanId") or None, s, max(s, e)))
    info["repeated_span_ids"] = len(spans) - len({s[0] for s in spans})
    return spans, dict(info)


def read_chrome(doc) -> tuple[list, dict]:
    events = doc if isinstance(doc, list) else doc["traceEvents"]
    info, lanes, begins = Counter(), defaultdict(list), defaultdict(list)
    timed = [ev for ev in events if isinstance(ev, dict) and ev.get("ph") in ("X", "B", "E")]
    scaled = [(int(Decimal(str(ev.get("ts", 0))) * 1000), n, ev) for n, ev in enumerate(timed)]
    for ts, n, ev in sorted(scaled, key=lambda x: x[:2]):
        lane = (str(ev.get("pid")), str(ev.get("tid")))
        if ev["ph"] == "X":
            info["x_without_dur"] += "dur" not in ev
            dur = int(Decimal(str(ev.get("dur") or 0)) * 1000)
            info["negative_dur"] += dur < 0
            lanes[lane].append((ts, ts + max(0, dur)))
        elif ev["ph"] == "B":
            begins[lane].append(ts)
        elif begins[lane]:
            lanes[lane].append((begins[lane].pop(), ts))
        else:
            info["e_without_b"] += 1
    info["b_without_e"] = sum(map(len, begins.values()))
    spans = []
    for lane, items in lanes.items():
        stack: list[tuple[str, int]] = []
        for s, e in sorted(items, key=lambda x: (x[0], -x[1])):
            stack = [x for x in stack if x[1] > s or (x[1] == s == e)]
            parent = next((i for i, pe in reversed(stack) if pe >= e), None)
            ident = f"{len(spans)}"
            info["partial_overlaps"] += bool(stack) and parent != stack[-1][0]
            spans.append((ident, parent, s, e))
            stack.append((ident, e))
    return spans, dict(info)


class Timeout(Exception):
    pass


def _alarm(*_):
    raise Timeout


def load(repo: str):
    sys.dont_write_bytecode = True  # leave the checkout untouched
    if repo not in sys.path:
        sys.path.insert(0, repo)
    import trace_diff
    return trace_diff


def one_file(job: tuple[str, dict, str]) -> dict:
    repo, src, data = job
    td = load(repo)
    blob = fetch(src, Path(data))
    row = {"repo": src["repo"], "path": src["path"], "bytes": len(blob)}
    text = blob.decode("utf-8", "replace")
    if '"resourceSpans"' not in text and not (re.match(r"\s*[\[{]", text) and re.search(r'"ph"\s*:', text)):
        return row | {"status": "out_of_scope"}
    row["format"] = "otlp" if '"resourceSpans"' in text else "chrome"
    try:
        doc = json.loads(text)
    except ValueError as exc:
        return row | {"status": "failed", "reason": "not strict JSON", "detail": str(exc)[:80]}
    if row["format"] == "otlp" and not (isinstance(doc, dict) and "resourceSpans" in doc):
        return row | {"status": "out_of_scope"}  # an API response that wraps OTLP
    spans, info = (read_otlp if row["format"] == "otlp" else read_chrome)(json.loads(text, parse_float=Decimal))
    row |= {"oracle_spans": len(spans), "oracle_notes": {k: v for k, v in info.items() if v}}
    signal.signal(signal.SIGALRM, _alarm)
    try:
        signal.alarm(TIMEOUT_S)
        t0 = time.perf_counter()
        trace = td.parse_trace(doc, "t")
        t1 = time.perf_counter()
        result = td.analyze_trace(trace)
        t2 = time.perf_counter()
    except Timeout:
        return row | {"status": "failed", "reason": f"over {TIMEOUT_S} s"}
    except Exception as exc:  # a crash is a result
        return row | {"status": "failed", "reason": type(exc).__name__, "detail": str(exc)[:80]}
    finally:
        signal.alarm(0)
    if not spans and not result.span_count:
        return row | {"status": "no_duration_events"}
    wall = (max(s[3] for s in spans) - min(s[2] for s in spans)) / 1e6 if spans else 0.0
    self_ms = total_self(spans) / 1e6
    tol = max(0.002, 1e-6 * max(wall, self_ms))
    return row | {
        "status": "parsed", "spans": result.span_count, "wall_ms": round(result.wall_ms, 6), "oracle_wall_ms": round(wall, 6),
        "sum_self_ms": round(result.sum_self_ms, 6), "oracle_sum_self_ms": round(self_ms, 6),
        "critical_path_ms": round(result.critical_path.total_ms, 6), "idle_ms": round(result.total_idle_ms, 6),
        "parse_s": round(t1 - t0, 3), "analyze_s": round(t2 - t1, 3), "warnings": len(result.warnings),
        "agree": {"span_count": result.span_count == len(spans), "wall": abs(result.wall_ms - wall) <= tol,
                  "sum_self": abs(result.sum_self_ms - self_ms) <= tol}}


def run_public(repo: Path, data: Path) -> dict:
    sources = json.loads((HERE / "sources.json").read_text(encoding="utf-8"))["files"]
    jobs = [(str(repo), src, str(data)) for src in sources]
    with concurrent.futures.ProcessPoolExecutor(max_workers=min(4, os.cpu_count() or 1)) as pool:
        rows = list(pool.map(one_file, jobs))
    scope = [r for r in rows if r["status"] != "out_of_scope"]
    done = [r for r in scope if r["status"] == "parsed"]
    big = max(done, key=lambda r: r["spans"])
    alone = one_file(next(j for j in jobs if (j[1]["repo"], j[1]["path"]) == (big["repo"], big["path"])))
    return {
        "files_listed": len(rows), "in_scope": len(scope), "by_status": dict(Counter(r["status"] for r in scope)),
        "by_format": {f: dict(Counter(r["status"] for r in scope if r["format"] == f)) for f in ("otlp", "chrome")},
        "failure_reasons": dict(Counter(r["reason"] for r in scope if r["status"] == "failed")),
        "spans_total": sum(r["spans"] for r in done),
        "agreement_all_parsed_files": {k: sum(r["agree"][k] for r in done) for k in ("span_count", "wall", "sum_self")} | {"out_of": len(done)},
        "files_with_unclosed_begin_events": {
            "files": sum("b_without_e" in r["oracle_notes"] for r in done),
            "note": "The tool closes these spans at the end of the trace and warns; this script leaves them out. Not comparable, not counted as an error."},
        "files_in_which_spans_were_dropped_because_ids_repeat": [
            {"path": r["path"], "events_kept": r["spans"], "events_in_file": r["oracle_spans"] + r["oracle_notes"].get("b_without_e", 0)}
            for r in done if r["spans"] < r["oracle_spans"] + r["oracle_notes"].get("b_without_e", 0)],
        "same_spans_in_both_readers": same_spans(done),
        "critical_path_share_of_wall": path_shares(done),
        "largest_parsed": {k: big[k] for k in ("repo", "path", "bytes", "spans")} | {
            "json_load": "not included", "parse_s": alone.get("parse_s"), "analyze_s": alone.get("analyze_s"),
            "note": "Run once more on its own."},
        "files": rows,
    }


def path_shares(done: list[dict]) -> dict:
    """How much of each trace the critical path explains. speedscope's files are tiny hand-made edge cases."""
    groups = {"otlp": [r for r in done if r["format"] == "otlp"], "chrome": [r for r in done if r["format"] == "chrome"],
              "chrome_without_speedscope": [r for r in done if r["format"] == "chrome" and r["repo"] != "jlfwong/speedscope"]}
    out = {"note": "Reported, not judged. Time in which nothing runs, or that no parent link explains, is not on the path."}
    for name, rows in groups.items():
        rows = [r for r in rows if r["wall_ms"] > r["idle_ms"]]
        wall = [r["critical_path_ms"] / r["wall_ms"] for r in rows]
        busy = [r["critical_path_ms"] / (r["wall_ms"] - r["idle_ms"]) for r in rows]
        out[name] = {"files": len(rows), "equal_to_wall": sum(x > 1 - 1e-5 for x in wall),
                     "median_pct_of_wall": round(statistics.median(wall) * 100, 2),
                     "median_pct_of_time_with_any_span_running": round(statistics.median(busy) * 100, 2)}
    return out


def same_spans(done: list[dict]) -> dict:
    """Agreement on files without unclosed begin events and without repeated ids."""
    out = {}
    for form in ("otlp", "chrome"):
        rows = [r for r in done if r["format"] == form and r["agree"]["span_count"] and "b_without_e" not in r["oracle_notes"]]
        off = sorted(abs(r["sum_self_ms"] / r["oracle_sum_self_ms"] - 1) * 100 for r in rows if not r["agree"]["sum_self"])
        out[form] = {"files": len(rows), "wall_agrees": sum(r["agree"]["wall"] for r in rows), "sum_self_agrees": len(rows) - len(off),
                     "sum_self_difference_pct_where_it_differs": {"median": round(statistics.median(off), 2), "max": round(max(off), 2)} if off else None}
    return out


# ---------------------------------------------------------------- 4. bundled samples

def run_samples(td, repo: Path) -> list[dict]:
    out = []
    for pair in ("checkout_n1", "rag_pipeline", "ci_build"):
        row = {"pair": pair}
        for side in ("baseline", "candidate"):
            path = repo / "samples" / f"{pair}_{side}.json"
            doc = json.loads(path.read_text(encoding="utf-8"), parse_float=Decimal)
            if isinstance(doc, dict) and "resourceSpans" in doc:
                times = [(s[2], s[3]) for s in read_otlp(doc)[0]]
            elif isinstance(doc, dict) and "traceEvents" in doc:
                times = [(s[2], s[3]) for s in read_chrome(doc)[0]]
            else:
                items = doc if isinstance(doc, list) else doc["spans"]
                times = [(int(Decimal(s["startMs"]) * 10**6), int((Decimal(s["startMs"]) + Decimal(s["durationMs"])) * 10**6)) for s in items]
            row[f"{side}_wall_ms"] = (max(e for _, e in times) - min(s for s, _ in times)) / 1e6
            row[f"{side}_tool_wall_ms"] = td.analyze_trace(td.load_trace(path)).wall_ms
        row["change_pct"] = round((row["candidate_wall_ms"] / row["baseline_wall_ms"] - 1) * 100, 1)
        out.append(row)
    return out


def git(repo: Path, *args: str) -> str:
    return subprocess.run(["git", "-C", str(repo), *args], capture_output=True, text=True, check=True).stdout.strip()


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--repo", type=Path, required=True, help="checkout of trace-diff")
    ap.add_argument("--data", type=Path, required=True, help="trace cache, outside any repository")
    ap.add_argument("--out", type=Path, required=True, help="results JSON to write")
    args = ap.parse_args()
    args.data.mkdir(parents=True, exist_ok=True)
    repo = args.repo.resolve()

    td = load(str(repo))

    out = {
        "date": datetime.date.today().isoformat(),
        "repo": "https://github.com/MAZIYEkd/trace-diff",
        "repo_commit": git(repo, "rev-parse", "HEAD"),
        "repo_source_modified": bool(git(repo, "status", "--porcelain", "--", "trace_diff")),
        "random_trees_nested": check_trees(td, overhang=False),
        "random_trees_overhanging_children": check_trees(td, overhang=True),
        "random_trees_with_depends_on": check_depends_on(td),
        "minimal_cases": run_minimal(td),
        "nanosecond_precision": check_precision(td),
        "bundled_samples": {"note": "Written by hand by the author; not measurements.", "pairs": run_samples(td, repo)},
        "public_traces": run_public(repo, args.data),
        "machine": {"python": platform.python_version(), "system": platform.system(),
                    "arch": platform.machine(), "cpu_count": os.cpu_count()},
    }
    args.out.write_text(json.dumps(out, indent=1) + "\n", encoding="utf-8")
    for key in ("random_trees_nested",
                "random_trees_overhanging_children", "random_trees_with_depends_on", "minimal_cases", "nanosecond_precision", "bundled_samples"):
        print(key, json.dumps(out[key]))
    print("public_traces", json.dumps({k: v for k, v in out["public_traces"].items() if k != "files"}))


if __name__ == "__main__":
    main()
