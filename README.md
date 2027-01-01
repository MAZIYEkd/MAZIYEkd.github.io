# MAZIYEkd.github.io

[![CI](https://github.com/MAZIYEkd/MAZIYEkd.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/MAZIYEkd/MAZIYEkd.github.io/actions/workflows/ci.yml)
[![Pages](https://github.com/MAZIYEkd/MAZIYEkd.github.io/actions/workflows/pages.yml/badge.svg)](https://maziyekd.github.io/)

The portfolio of MA ZIYE, an M.S. student at Kyushu University. It is written in English, Chinese and Japanese.

- [Home page](https://maziyekd.github.io/): a WebGL voyage from night to dawn, made with Three.js. Code in `src/voyage/`.
- [Text version](https://maziyekd.github.io/console/): projects, a KV-cache calculator, design notes, a pipeline simulation in the browser and a printable A4 resume. Code in `src/components/`.

## Cloud services

Two services that run on live public data from Kyushu.

| Project | The question | First results | Limits |
| :-- | :-- | :-- | :-- |
| [kumamoto-bus-ontime](https://github.com/MAZIYEkd/kumamoto-bus-ontime) (AWS) | How late is this bus usually, and how often is a change missed? | 70 of 359 records of “exactly on time” were buses that had left early. 6.4% of 10,886 stop passings were five or more minutes late. 10,967 delays were worked out again by separate code, with 0 differences | One snowy holiday afternoon, 1 January 2027. Not a normal weekday. Parts are adapted from Eugene Bus Watch (MIT) |
| [fukuoka-warning-guide](https://github.com/MAZIYEkd/fukuoka-warning-guide) (Google Cloud) | Is a weather warning an order to evacuate? | After a week of 1,905 telegrams, all 1,805 municipalities in Japan were in the same state as on the weather agency's page | The highest levels and river floods were only tested with samples. No official has reviewed the texts |

Bus data: 九州産交バス, 熊本都市バス, 熊本電鉄バス and 熊本バス, CC BY 4.0. Warnings: Japan Meteorological Agency, processed.

## Tools

| Project | What it does | Limits |
| :-- | :-- | :-- |
| [kv-lab](https://github.com/MAZIYEkd/kv-lab) ([open](https://maziyekd.github.io/kv-lab/)) | Works out KV-cache memory from published model configurations and GPU datasheets, with a roofline model and a PagedAttention simulation. DeepSeek-V3 needs 70,272 bytes per token in BF16, 56.9 times less than a hypothetical full multi-head cache of 128 heads × 128 dimensions | Nothing was run on a GPU. Speeds are estimates that assume 55% of peak compute and 70% of memory bandwidth |
| [trace-diff](https://github.com/MAZIYEkd/trace-diff) ([open](https://maziyekd.github.io/trace-diff/)) | Compares two traces (OTLP JSON, Chrome Trace or flat JSON) and shows what changed on the critical path. The browser version uploads nothing. The command line can fail a CI build that got slower | Compares one run with one other run. The three sample pairs are made-up examples |

Both have a Python command line that uses only the standard library.

## Experiments

Three learning prototypes about where LLM systems fail, and one team project.

| Project | What it is | What worked | What did not |
| :-- | :-- | :-- | :-- |
| [aegis-flow](https://github.com/MAZIYEkd/aegis-flow) ([demo](https://maziyekd.github.io/aegis-flow/)) | Async DAG runtime for LLM agents | 84.4% of workflows finish when 30% of calls return 429, against 42.9% with retries on the same model. Parallel runs are 1.34 to 1.90 times faster | Simulated, no LLM was called. If failures are independent, plain retry reaches 84.1% |
| [prism-rag](https://github.com/MAZIYEkd/prism-rag) ([demo](https://maziyekd.github.io/prism-rag/)) | Keyword and vector search, fused by rank | Keyword search: NDCG@10 of 0.835 on SciFact, 0.931 on JSQuAD | The hybrid scores lower, 0.574 and 0.893. The claim checker is no better than chance (balanced accuracy 0.50) |
| [sentinel-eval](https://github.com/MAZIYEkd/sentinel-eval) ([demo](https://maziyekd.github.io/sentinel-eval/)) | Rule-based firewall for LLM apps | 0 of 52,002 ordinary instructions blocked by mistake. Median 0.04 ms per text | Catches 18.7% of 930 human-written injections and none of 1,054 indirect ones |

The team project is [tokyogas_workshop_F](https://github.com/MAZIYEkd/tokyogas_workshop_F), a web prototype by Team F at the Tokyo Gas winter workshop. Its public repository only holds a README.

The three prototypes were measured on 2026-12-31 with default settings. Methods, sample sizes, confidence intervals and limits are in [`evidence/`](evidence/README.md).

## Run it

```bash
npm install
npm run dev      # local server
npm run build    # type-check and build into ./dist
python -m pytest # links, languages, and figures against evidence/
```

Name, links and project copy are in `src/config/profile.config.ts`. Interface labels are in `src/data/ui.i18n.ts`. The home page keeps its text in `src/voyage/content.ts`.
