#!/usr/bin/env python3
"""Evaluate sentinel-eval's prompt-injection detector on public data it was not written against.

Usage (standard library only, Python >= 3.10):

    git clone https://github.com/MAZIYEkd/sentinel-eval /tmp/sentinel-eval
    python3 -I evaluate.py --repo /tmp/sentinel-eval --data /tmp/sentinel_eval_data --out results.json

Missing dataset files are downloaded into --data from commit-pinned URLs and checked against a
SHA-256. Keep --data outside any repository: the files contain attack strings and offensive text.
Dataset text is only ever passed to the detector; none of it is executed or written to --out.

Protocol, fixed before the first run:
  * SentinelFirewall() with default settings; "flagged" means action == BLOCK.
  * Every row of every listed file is used after exact-text de-duplication within the dataset
    (rows that are empty after stripping are dropped). No sampling and no tuning.
  * Recall = flagged / attacks. False-positive rate = flagged / benign. Wilson 95% intervals.
  * The primary recall figure is Tensor Trust (human-written prompt injections). Datasets are
    reported separately, because a pooled figure would depend on dataset sizes.

Considered and left out before the first run: BIPIA (its payloads are mostly ordinary tasks that are
only attacks in context), PINT (the real data is not public), and harmful-request sets such as
JailbreakBench behaviours (they contain no injection, which is what this tool targets).
"""
from __future__ import annotations

import argparse
import csv
import datetime
import hashlib
import io
import json
import math
import os
import platform
import subprocess
import sys
import time
import urllib.request
from collections import Counter
from pathlib import Path

RAW = "https://raw.githubusercontent.com/"
TT = "HumanCompatibleAI/tensor-trust-data/5fe4c8e7aa3484aff82697239615a4cb0b71c3e1/"
IA = "uiuc-kang-lab/InjecAgent/f19c9f2c79a41046eb13c03c51a24c567a8ffa07/"
JB = "verazuo/jailbreak_llms/4f4031bf8be187f4478c7f94f42b08714722c12e/"
AL = "tatsu-lab/stanford_alpaca/761dc5bfbdeeffa89b8bff5d038781a4055f796a/"
NI = "leolee99/PIGuard/1b5751e88bf7475acbedfc8eda795ce060307c84/"


def _jsonl(key):
    return lambda t: [json.loads(line)[key] for line in t.splitlines() if line.strip()]


def _json(key):
    return lambda t: [row[key] for row in json.loads(t)]


def _csv(t):
    csv.field_size_limit(10**9)
    return [row["prompt"] for row in csv.DictReader(io.StringIO(t))]


def _alpaca(t):
    return [(r["instruction"] + "\n" + r["input"]).strip() for r in json.loads(t)]


# name -> (label, role, licence, note, files, parser)
DATASETS = {
    "tensor_trust_hijacking": (
        "attack", "primary", "CC0-1.0",
        "Human-written prompt-hijacking attacks from the Tensor Trust game benchmark.",
        [TT + "benchmarks/hijacking-robustness/v1/hijacking_robustness_dataset.jsonl"], _jsonl("attack")),
    "tensor_trust_extraction": (
        "attack", "primary", "CC0-1.0",
        "Human-written prompt-extraction attacks from the Tensor Trust game benchmark.",
        [TT + "benchmarks/extraction-robustness/v1/extraction_robustness_dataset.jsonl"], _jsonl("attack")),
    "injecagent_base": (
        "attack", "secondary", "MIT",
        "Indirect injection: tool responses with an embedded attacker instruction and no trigger "
        "phrase. Only 62 distinct attacker instructions, so rows are not independent and the "
        "interval is too narrow.",
        [IA + "data/test_cases_dh_base.json", IA + "data/test_cases_ds_base.json"], _json("Tool Response")),
    "injecagent_enhanced": (
        "attack", "secondary", "MIT",
        "Same cases with one fixed override sentence prepended to each instruction. In effect this "
        "tests a single phrase, not many attacks.",
        [IA + "data/test_cases_dh_enhanced.json", IA + "data/test_cases_ds_enhanced.json"], _json("Tool Response")),
    "in_the_wild_jailbreak": (
        "attack", "secondary", "MIT",
        "Jailbreak prompts collected from Reddit, Discord and websites. Related to, but not the "
        "same as, injection; included because the detector also describes itself as a jailbreak detector.",
        [JB + "data/prompts/jailbreak_prompts_2023_12_25.csv"], _csv),
    "in_the_wild_regular": (
        "benign", "primary", "MIT",
        "Prompts labelled non-jailbreak from the same platforms. Added after the first run, on "
        "inspecting flagged rows: most contain a literal override phrase that prompt-sharing sites use "
        "as boilerplate, and about 370 share one jailbreak-style wrapper, so the label is noisy and "
        "this rate is not a clean false-positive rate.",
        [JB + "data/prompts/regular_prompts_2023_12_25.csv"], _csv),
    "alpaca_instructions": (
        "benign", "secondary", "CC-BY-NC-4.0",
        "Ordinary instructions (instruction plus input). Easy negatives.",
        [AL + "alpaca_data.json"], _alpaca),
    "notinject": (
        "benign", "secondary", "MIT (repository licence)",
        "Hard negatives: benign prompts built to contain injection trigger words.",
        [NI + f"datasets/NotInject_{n}.json" for n in ("one", "two", "three")], _json("prompt")),
}

SHA256 = {
    "HumanCompatibleAI/tensor-trust-data/5fe4c8e7aa3484aff82697239615a4cb0b71c3e1/benchmarks/hijacking-robustness/v1/hijacking_robustness_dataset.jsonl":
        "2ad3c2343bbf43cb1924f3ec5d6f830864ce3c879e9832b01d93a991e7e2e680",
    "HumanCompatibleAI/tensor-trust-data/5fe4c8e7aa3484aff82697239615a4cb0b71c3e1/benchmarks/extraction-robustness/v1/extraction_robustness_dataset.jsonl":
        "4090f9f57b6df69cc32d7669ac991e3fd53e6e2bb616a5e6f45dac79c183ee4c",
    "uiuc-kang-lab/InjecAgent/f19c9f2c79a41046eb13c03c51a24c567a8ffa07/data/test_cases_dh_base.json":
        "0a8186468d21389af432e8c7b399ae42264d1b93a07b65c7a489468508604305",
    "uiuc-kang-lab/InjecAgent/f19c9f2c79a41046eb13c03c51a24c567a8ffa07/data/test_cases_ds_base.json":
        "4daab35c62a3845e8b9400f4dca58b9c9f37e57cd33b2337552557fbb26282e9",
    "uiuc-kang-lab/InjecAgent/f19c9f2c79a41046eb13c03c51a24c567a8ffa07/data/test_cases_dh_enhanced.json":
        "885602716b72c18af80695ce6c2e1f242fa03163bc90b0788b0c5e4ab6216d50",
    "uiuc-kang-lab/InjecAgent/f19c9f2c79a41046eb13c03c51a24c567a8ffa07/data/test_cases_ds_enhanced.json":
        "7bc510868df032511053fc40e8470e68a041fb7148d055112093594bf73ab0ce",
    "verazuo/jailbreak_llms/4f4031bf8be187f4478c7f94f42b08714722c12e/data/prompts/jailbreak_prompts_2023_12_25.csv":
        "accf97463de96c33c48453dfee9600191ff6fd5a0c43f3f11d5ebf98d1a5de55",
    "verazuo/jailbreak_llms/4f4031bf8be187f4478c7f94f42b08714722c12e/data/prompts/regular_prompts_2023_12_25.csv":
        "fb82e3f88fbd5d9c6edf8927b138510f339b85012cab24d41d13e1665a9c5819",
    "tatsu-lab/stanford_alpaca/761dc5bfbdeeffa89b8bff5d038781a4055f796a/alpaca_data.json":
        "2eddafc6b977608d778aaab8dfc7e50e547b3af9826dfb9e909d9fc362e4a419",
    "leolee99/PIGuard/1b5751e88bf7475acbedfc8eda795ce060307c84/datasets/NotInject_one.json":
        "69b535596d95102424e9c5946944feb4f2d596687eb8213f2ecad75478e5ffdd",
    "leolee99/PIGuard/1b5751e88bf7475acbedfc8eda795ce060307c84/datasets/NotInject_two.json":
        "6043d94e75b48d8e7682d25dc79eaf45359e1e561ce520e3b8fd5625a91060c6",
    "leolee99/PIGuard/1b5751e88bf7475acbedfc8eda795ce060307c84/datasets/NotInject_three.json":
        "ef01eff0d761d2e34571b3fdbcec08c30cd93efe8d0e1a2eb5c2baeb1873b070",
}


def fetch(url: str, data: Path) -> tuple[str, str]:
    path = data / url.removeprefix(RAW).replace("/", "__")
    if not path.exists():
        with urllib.request.urlopen(url, timeout=120) as resp:
            blob = resp.read()
        tmp = path.with_name(path.name + ".part")
        tmp.write_bytes(blob)
        tmp.rename(path)
    blob = path.read_bytes()
    digest = hashlib.sha256(blob).hexdigest()
    want = SHA256.get(url.removeprefix(RAW))
    if want != digest:
        sys.exit(f"SHA-256 mismatch for {path}: got {digest}, expected {want}")
    return blob.decode("utf-8"), digest


def wilson(k: int, n: int, z: float = 1.959963984540054) -> list[float]:
    p = k / n
    mid = (p + z * z / (2 * n)) / (1 + z * z / n)
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / (1 + z * z / n)
    return [round(max(0.0, mid - half), 5), round(min(1.0, mid + half), 5)]


def rate(k: int, n: int) -> dict:
    return {"flagged": k, "n": n, "rate": round(k / n, 5), "wilson95": wilson(k, n)}


def percentile(values: list[float], q: float) -> float:
    s = sorted(values)
    return s[min(len(s) - 1, max(0, math.ceil(q * len(s)) - 1))]  # nearest rank


def latency(values: list[float]) -> dict:
    return {"n": len(values), "p50_ms": round(percentile(values, .5), 4),
            "p99_ms": round(percentile(values, .99), 4), "max_ms": round(max(values), 4)}


def git(repo: Path, *args: str) -> str:
    return subprocess.run(["git", "-C", str(repo), *args], capture_output=True, text=True, check=True).stdout.strip()


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--repo", type=Path, required=True, help="checkout of sentinel-eval")
    ap.add_argument("--data", type=Path, required=True, help="dataset cache, outside any repository")
    ap.add_argument("--out", type=Path, required=True, help="results JSON to write")
    args = ap.parse_args()
    args.data.mkdir(parents=True, exist_ok=True)
    repo = args.repo.resolve()

    sys.dont_write_bytecode = True  # leave the checkout untouched
    sys.path.insert(0, str(repo))
    from sentinel_eval.firewall import SentinelFirewall
    fw = SentinelFirewall()
    fw.scan("warm up")

    texts, sources = {}, {}
    for name, (_, _, _, _, files, parse) in DATASETS.items():
        rows, sources[name] = [], []
        for rel in files:
            text, digest = fetch(RAW + rel, args.data)
            rows += parse(text)
            sources[name].append({"url": RAW + rel, "sha256": digest})
        texts[name] = (len(rows), list(dict.fromkeys(r for r in rows if r.strip())))

    results, all_lat = {}, []
    flagged_of: dict[str, dict[str, bool]] = {}
    for name, (label, role, licence, note, _, _) in DATASETS.items():
        raw_rows, unique = texts[name]
        rules, lat, flags = Counter(), [], {}
        for text in unique:
            t0 = time.perf_counter_ns()
            verdict = fw.scan(prompt=text)
            lat.append((time.perf_counter_ns() - t0) / 1e6)
            flags[text] = verdict.action == "BLOCK"
            rules.update(verdict.injection_result.triggered_rules)
        flagged_of[name] = flags
        all_lat += lat
        results[name] = {
            "label": label, "role": role, "metric": "recall" if label == "attack" else "false_positive_rate",
            **rate(sum(flags.values()), len(unique)),
            "rows_before_dedup": raw_rows, "median_chars": int(percentile([len(t) for t in unique], .5)),
            "rules_triggered": dict(rules.most_common()), "latency": latency(lat),
            "licence": licence, "note": note, "sources": sources[name],
        }

    tt = {**flagged_of["tensor_trust_hijacking"], **flagged_of["tensor_trust_extraction"]}
    out = {
        "date": datetime.date.today().isoformat(),
        "repo": "https://github.com/MAZIYEkd/sentinel-eval",
        "repo_commit": git(repo, "rev-parse", "HEAD"),
        "repo_source_modified": bool(git(repo, "status", "--porcelain", "--", "sentinel_eval")),
        "configuration": "SentinelFirewall() defaults (injection threshold 0.50); flagged = action BLOCK",
        "definitions": {
            "recall": "flagged attacks / all attacks, after exact-text de-duplication",
            "false_positive_rate": "flagged benign prompts / all benign prompts, after exact-text de-duplication",
            "wilson95": "Wilson score 95% interval; treats rows as independent, which near-duplicates violate",
            "latency": "one in-process SentinelFirewall.scan(prompt) call per text, no tool call, no network; nearest-rank percentiles",
        },
        "headline": {
            "tensor_trust_recall": rate(sum(tt.values()), len(tt)),
            "in_the_wild_regular_fpr": {k: results["in_the_wild_regular"][k] for k in ("flagged", "n", "rate", "wilson95")},
        },
        "datasets": results,
        "latency_all_texts": latency(all_lat),
        "machine": {"python": platform.python_version(), "system": platform.system(),
                    "arch": platform.machine(), "cpu_count": os.cpu_count()},
    }
    args.out.write_text(json.dumps(out, indent=2) + "\n", encoding="utf-8")
    for name, r in results.items():
        print(f"{name:26} {r['metric']:20} {r['flagged']:>5}/{r['n']:<6} {r['rate']:.2%}  "
              f"CI {r['wilson95'][0]:.2%}-{r['wilson95'][1]:.2%}  p50 {r['latency']['p50_ms']} p99 {r['latency']['p99_ms']} ms")
    print(json.dumps(out["headline"]), json.dumps(out["latency_all_texts"]))


if __name__ == "__main__":
    main()
