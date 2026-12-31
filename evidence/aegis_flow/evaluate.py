#!/usr/bin/env python3
"""Independent evaluation of aegis-flow. EVERYTHING HERE IS A SIMULATION: no LLM is called.

The repo's real scheduler, retry loop, circuit breaker and router are imported and run
unmodified. Only the model call is simulated (sleep + seeded HTTP 429). Time is virtual: an
asyncio loop that jumps to the next timer, so results are deterministic and contain no host
overhead. A smaller wall-clock run cross-checks the virtual clock.

    python evaluate.py /path/to/aegis-flow [--runs 1000] [--out results.json]

Needs only pydantic (the repo's own dependency). See results.json for definitions.
"""
from __future__ import annotations

import argparse
import asyncio
import datetime
import hashlib
import heapq
import itertools
import json
import math
import os
import platform
import random
import statistics as st
import subprocess
import sys
import time
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from types import SimpleNamespace

sys.dont_write_bytecode = True  # leave the evaluated repo untouched

SEED0 = 100_000          # disjoint from the repo benchmark's seeds (1000-1074)
BATCH = 25               # concurrent workflows sharing one breaker registry (repo benchmark: 25)
LATENCY_SCALE = 0.22     # repo benchmark value
THRESHOLD, COOLDOWN = 2, 0.18  # repo benchmark breaker settings
RATES = (0.05, 0.15, 0.30, 0.50)
PERSISTENCE = (0.0, 0.5, 1.0)
# (scope, persistence). With frontier_only the fallbacks cannot fail, so one persistence value suffices.
FAULTS = [*itertools.product(("all_tiers", "shared_provider"), PERSISTENCE), ("frontier_only", 1.0), ("endpoint_outage", None)]
OUTAGE_WINDOW_S, OUTAGE_ARRIVAL_S = 1.0, 2.0
ARMS = {
    # name: (breaker/fallback enabled, failure_threshold, cooldown_s, max_retries, router)
    "no_retry":               (False, 1, 0.0, 0, False),
    "retry_same_model":       (False, 1, 0.0, 2, False),
    "fallback_no_breaker":    (True, 10**9, 0.0, 2, False),
    "breaker_fallback":       (True, THRESHOLD, COOLDOWN, 2, False),
    "breaker_fallback_router": (True, THRESHOLD, COOLDOWN, 2, True),
}
DEFINITIONS = {
    "completion_rate": "Share of simulated workflows in which all 6 nodes returned an output (engine status SUCCEEDED). It says nothing about answer quality.",
    "speedup": "p50 end-to-end latency with force_sequential=True divided by p50 with parallel waves; same pinned models, same seeds, no faults, router and breaker off.",
    "rate": "Stationary probability that one model call returns HTTP 429.",
    "persistence": "Chance that a 429 simply carries over to the node's next attempt on that model/provider; otherwise the attempt is redrawn. 0 = independent attempts, 1 = a retry can never help (the repo benchmark's assumption).",
    "scope:all_tiers": "Every model tier, fallbacks included, fails at the stated rate, independently.",
    "scope:shared_provider": "As all_tiers, but the two Gemini tiers share one fault draw, so falling back between them does not help.",
    "scope:frontier_only": "Only Claude Sonnet and Gemini Pro can fail; the Flash and local fallbacks are perfect (the repo benchmark's assumption).",
    "scope:endpoint_outage": "Endpoint-wide outages, the case breakers are designed for: in each 1 s window each tier is, with the stated probability, down for ALL callers; 25 workflows arrive over 2 s. Outcomes are correlated within a batch, so use ci95_cluster here, not ci95. Uses twice the runs.",
    "failed_calls_per_run": "Mean number of simulated calls per workflow that ended in HTTP 429 (load wasted on a throttled endpoint).",
    "arm:no_retry": "One attempt per node, same model.",
    "arm:retry_same_model": "Up to 3 attempts per node on the same model, engine's exponential backoff (8 ms base), no breaker.",
    "arm:fallback_no_breaker": "Up to 3 attempts, moving to another tier after a 429; breaker threshold set so high that it never opens (ablation).",
    "arm:breaker_fallback": "Up to 3 attempts with fallback plus the 3-state breaker (threshold 2, cooldown 0.18 s, as in the repo benchmark), shared by 25 concurrent workflows.",
    "arm:breaker_fallback_router": "breaker_fallback plus the semantic router choosing the first model.",
    "ci95": "Wilson score interval, treating workflows as independent.",
    "ci95_cluster": "Percentile bootstrap over batches of 25 workflows, which share a breaker and so are not strictly independent.",
}


def load_repo(repo):
    sys.path[:0] = [repo, str(Path(repo) / "benchmarks")]
    import aegis_flow.engine as engine
    import run_benchmarks as bench
    from aegis_flow import presets, circuit_breaker, models
    return SimpleNamespace(engine=engine, bench=bench, presets=presets, cb=circuit_breaker, models=models)


class VirtualLoop(asyncio.SelectorEventLoop):
    """Event loop whose clock jumps straight to the next live timer."""

    def __init__(self):
        self._vt = 0.0
        super().__init__()

    def time(self):
        return self._vt

    def _run_once(self):
        q = self._scheduled
        while q and q[0]._cancelled:
            self._timer_cancelled_count -= 1
            heapq.heappop(q)._scheduled = False
        if not self._ready and q:
            self._vt = max(self._vt, q[0]._when)
        super()._run_once()


def rng(*key):
    return random.Random(int.from_bytes(hashlib.sha256(":".join(map(str, key)).encode()).digest()[:8], "big"))


def make_executor(R, rate, persistence, scope, jitter="uniform8"):
    Tier, catalog = R.models.ModelTier, R.models.MODEL_CATALOG
    frontier = {Tier.CLAUDE_3_7_SONNET, Tier.GEMINI_2_5_PRO}

    def throttled(seed, node_id, tier, attempt):
        if rate <= 0 or (scope == "frontier_only" and tier not in frontier):
            return False
        if scope == "endpoint_outage":
            window = int((asyncio.get_running_loop().time() - call.t0) / OUTAGE_WINDOW_S)
            return rng("out", (seed - SEED0) // BATCH, tier.value, window).random() < rate
        # Common random numbers: every arm sees the same fault history for the same seed.
        r = rng("429", seed, node_id, catalog[tier].provider if scope == "shared_provider" else tier.value)
        state = r.random() < rate
        for _ in range(attempt - 1):
            carry, fresh = r.random() < persistence, r.random() < rate
            state = state if carry else fresh
        return state

    async def call(node, tier, ctx, attempt):
        r = rng("lat", ctx.seed, node.node_id, tier.value, attempt)
        # lognormal is mean-1, sigma 0.5: a heavier tail than the repo's +/-8% uniform jitter
        f = r.uniform(0.92, 1.08) if jitter == "uniform8" else math.exp(r.gauss(-0.125, 0.5))
        down = throttled(ctx.seed, node.node_id, tier, attempt)
        await asyncio.sleep(catalog[tier].typical_latency_ms * LATENCY_SCALE * f / 1000)
        if down:
            call.failed += 1
            raise R.engine.RateLimitError(f"simulated HTTP 429 from {tier.value}")
        return R.engine.ExecutorOutput(
            content={"node_id": node.node_id},
            input_tokens=max(1, int(node.estimated_input_tokens * r.uniform(0.97, 1.03))),
            output_tokens=max(1, int(node.estimated_output_tokens * r.uniform(0.97, 1.03))))
    call.t0, call.failed, call.per_batch, call.arrival_s = 0.0, 0, [], OUTAGE_ARRIVAL_S if scope == "endpoint_outage" else 0.0
    return call


def dag(R, name):
    if name == "benchmark_6node":
        return R.bench.build_benchmark_6node_dag()
    p = R.presets.get_workflow_presets()[name]
    return p.nodes, p.edges


async def batch(R, nodes, edges, executor, seeds, *, breaker, threshold=1, cooldown=0.0,
                router=False, sequential=False, clock):
    """Run `seeds` concurrently against one shared breaker registry."""
    reg = R.cb.CircuitBreakerRegistry(failure_threshold=threshold, recovery_cooldown_s=cooldown, clock=clock)

    executor.t0, before = asyncio.get_running_loop().time(), executor.failed

    async def one(seed):
        if executor.arrival_s:
            await asyncio.sleep(rng("start", seed).uniform(0, executor.arrival_s))
        rt = R.engine.DAGRuntime(executor=executor, circuit_registry=reg, enable_circuit_breaker=breaker,
                                 enable_semantic_router=router, force_sequential=sequential)
        res = await rt.execute("eval", nodes, edges, budget_limit_usd=0.25, seed=seed)
        statuses = [s.status.value for s in res.spans]
        return (res.status == "SUCCEEDED", res.wall_clock_ms, res.total_cost_usd,
                "CIRCUIT_OPEN" in statuses, res.status == "BUDGET_EXCEEDED")
    out = await asyncio.gather(*(one(s) for s in seeds))
    executor.per_batch.append(executor.failed - before)
    return out


def run(R, runs, dag_name, executor, retries=2, virtual=True, **kw):
    nodes, edges = dag(R, dag_name)
    nodes = [n.model_copy(update={"max_retries": retries}) for n in nodes]
    loop = VirtualLoop() if virtual else asyncio.new_event_loop()
    clock = loop.time if virtual else time.monotonic
    # Timing hook only: the engine calls time.perf_counter() and nothing else from `time`.
    R.engine.time = SimpleNamespace(perf_counter=loop.time) if virtual else time
    try:
        return [loop.run_until_complete(batch(R, nodes, edges, executor, range(SEED0 + i, SEED0 + min(i + BATCH, runs)),
                                              clock=clock, **kw)) for i in range(0, runs, BATCH)]
    finally:
        loop.close()
        R.engine.time = time


def wilson(k, n, z=1.959964):
    p, d = k / n, 1 + z * z / n
    c, h = (p + z * z / 2 / n) / d, z * math.sqrt(p * (1 - p) / n + z * z / 4 / n / n) / d
    return [round(100 * max(0, c - h), 2), round(100 * min(1, c + h), 2)]


def pct_ci(vals, digits):
    vals = sorted(vals)
    return [round(vals[int(q * (len(vals) - 1))], digits) for q in (0.025, 0.975)]


def completion_cell(args):
    repo, runs, scope, persistence, rate, arm = args
    R = load_repo(repo)
    brk, thr, cool, retries, router = ARMS[arm]
    runs *= 2 if scope == "endpoint_outage" else 1
    ex = make_executor(R, rate, persistence, scope)
    bs = run(R, runs, "benchmark_6node", ex, retries=retries,
             breaker=brk, threshold=thr, cooldown=cool, router=router)
    flat = [x for b in bs for x in b]
    k, r = sum(x[0] for x in flat), random.Random(7)
    per = [(sum(x[0] for x in b), len(b)) for b in bs]
    boots = []
    for _ in range(1000):
        s = r.choices(per, k=len(per))
        boots.append(100 * sum(a for a, _ in s) / sum(b for _, b in s))
    return {"scope": scope, "persistence": persistence, "rate": rate, "arm": arm, "n": len(flat), "completed": k,
            "completion_rate_pct": round(100 * k / len(flat), 2), "ci95": wilson(k, len(flat)),
            "ci95_cluster": pct_ci(boots, 2),
            "failed_calls_per_run": round(ex.failed / len(flat), 3),
            "_failed_per_batch": ex.per_batch,
            "runs_failed_with_all_circuits_open": sum(x[3] for x in flat),
            "runs_budget_halted": sum(x[4] for x in flat)}


def breaker_effect(cells):
    """Failed calls with the breaker vs the same fallback without it, paired by batch."""
    out = []
    for rate in RATES:
        a, b = (next(c for c in cells if (c["scope"], c["rate"], c["arm"]) == ("endpoint_outage", rate, arm))
                for arm in ("fallback_no_breaker", "breaker_fallback"))
        pairs, r = list(zip(a["_failed_per_batch"], b["_failed_per_batch"])), random.Random(7)
        boots = [100 * (1 - sum(y for _, y in s) / max(1, sum(x for x, _ in s)))
                 for s in (r.choices(pairs, k=len(pairs)) for _ in range(1000))]
        out.append({"rate": rate, "n_runs_per_arm": a["n"], "n_batches": len(pairs),
                    "failed_calls_without_breaker": sum(x for x, _ in pairs), "failed_calls_with_breaker": sum(y for _, y in pairs),
                    "reduction_pct": round(100 * (1 - sum(y for _, y in pairs) / sum(x for x, _ in pairs)), 1),
                    "ci95_cluster": pct_ci(boots, 1)})
    return out


def ratio_summary(seq, par):
    r, n = random.Random(7), len(seq)
    boots = []
    for _ in range(1000):
        idx = r.choices(range(n), k=n)
        boots.append(st.median(seq[i] for i in idx) / st.median(par[i] for i in idx))
    return {"n_pairs": n, "sequential_p50_ms": round(st.median(seq), 2), "parallel_p50_ms": round(st.median(par), 2),
            "speedup_p50": round(st.median(seq) / st.median(par), 3), "ci95_bootstrap": pct_ci(boots, 3)}


def speedup_cell(args):
    repo, runs, dag_name, jitter, virtual = args
    R = load_repo(repo)
    ex = make_executor(R, 0, 0, "all_tiers", jitter)
    s, p = ([x[1] for b in run(R, runs, dag_name, ex, virtual=virtual, breaker=False, sequential=q) for x in b]
            for q in (True, False))
    return {"dag": dag_name, "latency_model": jitter, "clock": "virtual" if virtual else "wall", **ratio_summary(s, p)}


def cost_section(repo, runs):
    """Fault-free cost: is the saving anything more than using cheaper models?"""
    R = load_repo(repo)
    ex, out = make_executor(R, 0, 0, "all_tiers"), {}
    for name, router in (("static_pro_and_sonnet", False), ("router", True)):
        out[name] = st.mean(x[2] for b in run(R, runs, "benchmark_6node", ex, breaker=False, router=router) for x in b)
    nodes, _ = dag(R, "benchmark_6node")
    for tier in R.models.ModelTier:
        out[f"all_{tier.value}"] = sum(
            R.models.MODEL_CATALOG[tier].estimate_cost_usd(n.estimated_input_tokens, n.estimated_output_tokens) for n in nodes)
    base = out["static_pro_and_sonnet"]
    return {"n": runs, "note": "USD is estimated from prices hard-coded in the repo, not billed. all_* rows are computed from token estimates. No quality is measured.",
            "configs": {k: {"usd_per_run": round(v, 6), "vs_static_pct": round(100 * (v / base - 1), 1)} for k, v in out.items()}}


def git(repo, *a):
    return subprocess.run(["git", "-C", repo, *a], capture_output=True, text=True).stdout.strip()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("repo")
    ap.add_argument("--runs", type=int, default=1000, help="workflows per point")
    ap.add_argument("--out", default=str(Path(__file__).with_name("results.json")))
    a = ap.parse_args()
    repo, t0 = str(Path(a.repo).resolve()), time.time()

    # Wall-clock checks first, while nothing else is using the CPU.
    wall_speed = speedup_cell((repo, 200, "benchmark_6node", "uniform8", False))
    R = load_repo(repo)
    wall_ok = [x[0] for b in run(R, 500, "benchmark_6node", make_executor(R, 0.30, 0.5, "all_tiers"), virtual=False,
                                 breaker=True, threshold=THRESHOLD, cooldown=COOLDOWN) for x in b]
    dags = ["benchmark_6node", *R.presets.get_workflow_presets()]
    with ProcessPoolExecutor(os.cpu_count()) as pool:
        speed = list(pool.map(speedup_cell, [(repo, a.runs, d, j, True) for d in dags for j in ("uniform8", "lognormal")]))
        cells = list(pool.map(completion_cell, [(repo, a.runs, *f, rate, arm) for f, rate, arm in itertools.product(FAULTS, RATES, ARMS)]))
    effect = breaker_effect(cells)
    for c in cells:
        del c["_failed_per_batch"]
    report = {
        "simulation": True,
        "notice": "All model calls, latencies and HTTP 429 errors are simulated. No LLM was called. Only the scheduler, retry, breaker and router code is real.",
        "date": datetime.date.today().isoformat(),
        "repo_commit": git(repo, "rev-parse", "HEAD"),
        "repo_dirty": bool(git(repo, "status", "--porcelain")),
        "python": platform.python_version(),
        "runs_per_point": a.runs,
        "seeds": f"{SEED0}..{SEED0 + a.runs - 1} (endpoint_outage: ..{SEED0 + 2 * a.runs - 1}); same seeds for every arm",
        "settings": {"batch_sharing_breaker": BATCH, "latency_scale": LATENCY_SCALE, "breaker_threshold": THRESHOLD,
                     "breaker_cooldown_s": COOLDOWN, "backoff_base_ms": 8,
                     "latency_of_a_429": "same as a successful call (repo benchmark behaviour; real 429s usually return faster)"},
        "definitions": DEFINITIONS,
        "speedup_parallelism_only": speed,
        "wall_clock_cross_check": {
            "speedup": wall_speed,
            "completion_breaker_fallback_all_tiers_rate30_persistence50": {
                "n": 500, "completion_rate_pct": round(100 * sum(wall_ok) / 500, 2), "ci95": wilson(sum(wall_ok), 500)}},
        "breaker_effect_on_failed_calls_endpoint_outage": effect,
        "completion": cells,
        "cost_no_faults": cost_section(repo, a.runs),
        "elapsed_s": round(time.time() - t0, 1),
    }
    Path(a.out).write_text(json.dumps(report, indent=1) + "\n", encoding="utf-8")

    print("SIMULATED model calls, n =", a.runs, "per point")
    for s in [*speed, wall_speed]:
        print(f"  {s['dag']:22} {s['latency_model']:9} {s['clock']:7} {s['speedup_p50']:.2f}x {s['ci95_bootstrap']}")
    print("  completion % (failed calls per run):", " | ".join(ARMS))
    for (scope, pers, rate), g in itertools.groupby(cells, key=lambda c: (c["scope"], c["persistence"], c["rate"])):
        print(f"  {scope:16} persist={pers} 429={rate:.2f}  " + "  ".join(f"{c['completion_rate_pct']:6.2f} ({c['failed_calls_per_run']:.2f})" for c in g))
    for e in effect:
        print(f"  outage {e['rate']:.2f}: failed calls {e['failed_calls_without_breaker']} -> {e['failed_calls_with_breaker']} (-{e['reduction_pct']}% {e['ci95_cluster']})")
    print("  wall-clock check:", report["wall_clock_cross_check"]["completion_breaker_fallback_all_tiers_rate30_persistence50"])
    print("  cost:", {k: v["vs_static_pct"] for k, v in report["cost_no_faults"]["configs"].items()}, f"\n  {report['elapsed_s']}s")


if __name__ == "__main__":
    main()
