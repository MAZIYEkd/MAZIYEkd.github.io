# Evidence

The re-tested figures on the site come from this folder. Results on my own test sets are in the `benchmarks/` folders of Aegis-Flow, Prism-RAG and Sentinel-Eval. All five projects were tested on 2026-12-31 with default settings and no tuning. The scripts, the evaluation and the fixes it led to in kv-lab and trace-diff were written with an AI coding agent. Each `results.json` records the commit tested, the sample sizes and, where a rate or a mean is estimated, the confidence intervals. Rows without an interval are exact counts, comparisons or timings.

| Project | What was measured | Result | 95% CI |
| :-- | :-- | :-- | :-- |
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
| trace-diff | Self time against a brute-force count on 4,000 random traces (125,326 values) | 0 wrong | |
| trace-diff | Critical path adds up to the wall time, 2,000 random nested traces | 2,000 of 2,000 | |
| trace-diff | Same with `depends_on` links between spans, 2,000 traces | 2,000 of 2,000 (first run 1,245) | |
| trace-diff | Public trace files with spans that could be analysed (153 files) | 150 (first run 128). The other 3 are cut off and not valid JSON | |
| trace-diff | Wall time and summed self time on public files where both readers see the same spans | OTLP 35 of 35 equal, Chrome 79 of 79 (first run 30 of 30 and 50 of 66) | |
| trace-diff | Largest public trace, 437,413 spans, 128 MB | 9 s after loading the JSON (first run 133 s) | |

## What changed from the earlier figures

- **2.75× speedup** mixed parallel scheduling with cheaper, faster models. Parallel scheduling alone gives 1.34× to 1.90×, depending on the graph and on how uneven the latencies are.
- **100% completion** assumed the fallback models can never fail.
- **0.952 NDCG@5** and **F1 1.00** came from a self-made set of 24 documents, 25 queries and 16 cases.
- **100% detection** came from 1,200 samples generated from the same templates as the rules.

## Bugs the first run found

The first run is kept in [`first_run.json`](trace_diff/first_run.json) for trace-diff. The fixes are in [trace-diff 1](https://github.com/MAZIYEkd/trace-diff/pull/1) and [kv-lab 1](https://github.com/MAZIYEkd/kv-lab/pull/1), and both tools were then run again with the same script and inputs. That second run shows the bugs are gone. It is not a test on unseen data.

- **trace-diff** crashed when the last span had zero length, dropped spans when Chrome events shared an id, lost parent links at large timestamps, left waits on `depends_on` out of the critical path and stopped at the first idle gap. One slow loop took 128 s on the largest file.
- **kv-lab** counted DeepSeek-V3's active experts twice, so the weights read per decode step were 51% too high at batch 1 and 9% at batch 8. They are now within 1.5% of the published expert sizes.

## Limits

- Aegis-Flow figures are simulations. No LLM was called. The 84.4% assumes a retry has a 50% chance of hitting the same 429. When failures are independent, plain retry does about as well. The gain comes from the fallback models. The breaker's own contribution is fewer wasted calls.
- The dense side of Prism-RAG is a hashed stand-in, not a neural embedding model.
- kv-lab assumes 55% of peak compute and 70% of peak bandwidth. These are defaults, not measurements. It leaves out communication and scheduling, so it is optimistic: all 36 published values are slower.
- Qwen 2.5 (three of the nine models) was checked against LitGPT's copy of the configs, because Alibaba's own files could not be reached. GPU figures were checked for H100, A100, L40S and L4. RTX 4090, M4 Max, power and prices were not.
- The 56.9× cache reduction for DeepSeek-V3 is relative to a hypothetical version that stores all 128 heads uncompressed. Against 8 shared KV heads of the same size it is 3.6×. Per token, V3 stores 4.7× less than Llama 3.1 70B.
- The three trace-diff sample pairs (624 ms to 212 ms and so on) are written by hand. The arithmetic is right, but nothing was measured.
- trace-diff leaves idle time out of the critical path, so on browser recordings the path covers 29% of the wall time at the median (88 files) and all of the time in which something runs. When children start before their parent, the path may cut them at the parent's start.
- 35 public Chrome files contain begin events that never end. trace-diff closes them at the end of the trace and the independent reader leaves them out, so those files are not compared.
- The public OTLP files are small test fixtures (59 spans at most). The Chrome files are mostly browser recordings from the Catapult, Lighthouse and DevTools test suites.
- Datasets are downloaded from their publishers and are not redistributed here. Licences are listed in the scripts, for trace-diff in [`sources.json`](trace_diff/sources.json).

## Run it again

Each script starts with its exact commands: [`aegis_flow`](aegis_flow/evaluate.py), [`prism_rag`](prism_rag/evaluate.py), [`sentinel_eval`](sentinel_eval/evaluate.py), [`kv_lab`](kv_lab/evaluate.py), [`trace_diff`](trace_diff/evaluate.py). The projects’ own tests pass (kv-lab 33, trace-diff 247) and now cover the bugs above.
