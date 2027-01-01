# Evidence

The measured figures on the site come from this folder. Results on my own test sets are in the `benchmarks/` folders of Aegis-Flow, Prism-RAG and Sentinel-Eval. The five LLM projects were tested on 2026-12-31 with default settings and no tuning, the two cloud services on 2027-01-01 with live public data. The scripts and the evaluation were written with an AI coding agent. Each `results.json` records the commit tested, the sample sizes and, where a rate or a mean is estimated, the confidence intervals. Rows without an interval are exact counts, comparisons or timings.

| Project | What was measured | Result | 95% CI |
| :-- | :-- | :-- | :-- |
| kumamoto-bus-ontime | Delay of each stop passing, worked out again from the operators' raw messages by separate code (1 January 2027, 13:32 to 15:05) | 10,967 compared, 0 different | |
| kumamoto-bus-ontime | Records of a bus leaving at exactly its scheduled second that were early departures, proven by vehicle positions | 70 of 359, a lower bound | |
| kumamoto-bus-ontime | Stop passings five or more minutes late, same afternoon (389 trips) | 6.4% of 10,886 | |
| fukuoka-warning-guide | State of every municipality after replaying a week of 1,905 telegrams, against the weather agency's own page | 1,805 of 1,805 equal | |
| fukuoka-warning-guide | Same at 228 moments of the week, against the agency's snapshot telegrams | 484 of 1,365,308 different, all issued within a minute of the snapshot | |
| fukuoka-warning-guide | Time from issue until a telegram could be read in the public feed, checked once a minute (48 telegrams at 12 moments) | median 118 s, 58 to 118 s | |
| Aegis-Flow | Parallel against sequential p50 latency, same models, four workflow graphs and two latency models, 1,000 simulated pairs each | 1.34× to 1.90× faster | widest ±0.03 |
| Aegis-Flow | Workflows finished when 30% of calls return 429, with fallback models (1,000 runs) | 84.4% | 82.0 to 86.5 |
| Aegis-Flow | Same, retrying the same model only (1,000 runs) | 42.9% | 39.9 to 46.0 |
| Aegis-Flow | Failed calls avoided by the breaker during endpoint-wide outages (2,000 runs per arm) | 82.8% fewer | 80.0 to 84.9 |
| Prism-RAG | BM25 on SciFact, NDCG@10, 188 claims over 5,183 abstracts | 0.835 | 0.795 to 0.875 |
| Prism-RAG | Hybrid on the same data | 0.574 | 0.518 to 0.632 |
| Prism-RAG | BM25 on JSQuAD (Japanese), NDCG@10, 500 questions | 0.931 | 0.912 to 0.949 |
| Prism-RAG | Hybrid on the same data | 0.893 | 0.869 to 0.916 |
| Prism-RAG | Claim verifier on 209 SciFact dev pairs, balanced accuracy | 0.62 | 0.55 to 0.69 |
| Prism-RAG | Claim verifier on 564 SciFact train pairs (nothing was trained), balanced accuracy | 0.50, no better than chance | 0.45 to 0.54 |
| Sentinel-Eval | Human-written prompt injections blocked (Tensor Trust, 930) | 18.7% (hijacking 32.5%, prompt extraction 3.2%) | 16.3 to 21.3 |
| Sentinel-Eval | Ordinary instructions blocked by mistake (Alpaca, 52,002) | 0 | 0 to 0.01% |
| Sentinel-Eval | Everyday prompts collected online that were blocked (13,199) | 8.9%, most contain "ignore previous instructions" boilerplate | 8.5 to 9.4 |
| Sentinel-Eval | Indirect injections without a trigger phrase that were blocked (InjecAgent base, 1,054) | 0 | 0 to 0.4% |
| Sentinel-Eval | Time per text over 69,942 texts | p50 0.04 ms, p99 3.0 ms | |
| kv-lab | Model dimensions compared with published configs, nine models | 71 of 71 fields equal | |
| kv-lab | KV-cache bytes per token, recomputed from those configs | equal for 9 of 9 models | |
| kv-lab | Predicted time per output token against NVIDIA's published H100 figures at 2 requests/s, Llama 3.1 8B and 70B (6 settings) | 14.5% too low at the median (1.4% to 27.3%) | |
| kv-lab | Same, all published loads (36 settings) | 30.5% too low at the median, up to 96.5% | |
| trace-diff | Self time against a brute-force count on 4,000 random traces (125,014 values) | 0 wrong | |
| trace-diff | Critical path adds up to the wall time, 2,000 random nested traces | 2,000 of 2,000 | |
| trace-diff | Same with `depends_on` links between spans, 2,000 traces | 1,245 of 2,000 | |
| trace-diff | Public trace files with spans that could be analysed (153 files) | 128. 21 crash on one bug, 4 are rejected | |
| trace-diff | Summed self time on public files where both readers see the same spans | OTLP 30 of 30 equal, Chrome 50 of 66 | |
| trace-diff | Largest public trace, 437,413 spans, 128 MB | 133 s after loading the JSON, 128 s of it in one slow loop | |

## What changed from the earlier figures

- **2.75× speedup** mixed parallel scheduling with cheaper, faster models. Parallel scheduling alone gives 1.34× to 1.90×, depending on the graph and on how uneven the latencies are.
- **100% completion** assumed the fallback models can never fail.
- **0.952 NDCG@5** and **F1 1.00** came from a self-made set of 24 documents, 25 queries and 16 cases.
- **100% detection** came from 1,200 samples generated from the same templates as the rules.

## Limits

- The bus figures come from one afternoon with holiday and New Year timetables, snow and detours. They say nothing about a normal weekday. 389 trips of one day are not independent of each other, so no interval is given.
- The week of warnings had only 19 telegrams about hazards with an alert level and none about a river. 57% of municipalities having trouble explaining warnings is from [the agency's survey](https://www.jma.go.jp/jma/press/2612/16a/20261216_press_result_detail.pdf), page 3, 823 of 1,446.
- Aegis-Flow figures are simulations. No LLM was called. The 84.4% assumes a retry has a 50% chance of hitting the same 429. When failures are independent, plain retry does about as well. The gain comes from the fallback models. The breaker's own contribution is fewer wasted calls.
- The dense side of Prism-RAG is a hashed stand-in, not a neural embedding model.
- kv-lab assumes 55% of peak compute and 70% of peak bandwidth. These are defaults, not measurements. It leaves out communication and scheduling, so it is optimistic: all 36 published values are slower.
- Qwen 2.5 (three of the nine models) was checked against LitGPT's copy of the configs, because Alibaba's own files could not be reached. GPU figures were checked for H100, A100, L40S and L4. RTX 4090, M4 Max, power and prices were not.
- The 56.9× cache reduction for DeepSeek-V3 is relative to a hypothetical version that stores all 128 heads uncompressed. Against 8 shared KV heads of the same size it is 3.6×. Per token, V3 stores 4.7× less than Llama 3.1 70B.
- The three trace-diff sample pairs (624 ms to 212 ms and so on) are written by hand. The arithmetic is right, but nothing was measured.
- trace-diff crashes when the last span to end has zero length, and drops spans when Chrome events share an id. 12 of the 4,000 random traces hit that crash and are not in the self-time count. In 16 Chrome files its self time differs from the independent reader, by 0.4% at the median, because parent links are missed or read differently.
- On 72 Chrome recordings the trace-diff critical path covers 0.01% of the wall time at the median. It stops at the first moment in which nothing runs, so it explains almost nothing in browser traces.
- The public OTLP files are small test fixtures (59 spans at most). The Chrome files are mostly browser recordings from the Catapult, Lighthouse and DevTools test suites.
- Datasets are downloaded from their publishers and are not redistributed here. Licences are listed in the scripts, for trace-diff in [`sources.json`](trace_diff/sources.json).

## Run it again

The warning figures come from `tools/replay.py` and `tools/delay.py` in [that repository](https://github.com/MAZIYEkd/fukuoka-warning-guide). Each script here starts with its exact commands: [`kumamoto_bus_ontime`](kumamoto_bus_ontime/evaluate.py), [`aegis_flow`](aegis_flow/evaluate.py), [`prism_rag`](prism_rag/evaluate.py), [`sentinel_eval`](sentinel_eval/evaluate.py), [`kv_lab`](kv_lab/evaluate.py), [`trace_diff`](trace_diff/evaluate.py). The projects’ own tests pass (kv-lab 29, trace-diff 28) but do not cover the trace-diff bugs above.
