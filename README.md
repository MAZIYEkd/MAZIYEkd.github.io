# MAZIYEkd.github.io — Master Trilingual AI Systems & Full-Stack Portfolio Hub

[![CI](https://github.com/MAZIYEkd/MAZIYEkd.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/MAZIYEkd/MAZIYEkd.github.io/actions/workflows/ci.yml)
[![Pages](https://github.com/MAZIYEkd/MAZIYEkd.github.io/actions/workflows/pages.yml/badge.svg)](https://maziyekd.github.io/)

> **MA ZIYE (`@MAZIYEkd` · alias `bbchanchannel`)**
> M.S. Student @ **Kyushu University (九州大学大学院 修士課程)** · Fukuoka / Tokyo, Japan (`UTC+9`)

The home page is an original WebGL voyage from night to dawn (`src/voyage/`, Three.js), where each project is an installation you can operate. The detailed text version, simulator, RFCs and printable resume live at [`/console/`](https://maziyekd.github.io/console/) (`console/index.html`).

Unified trilingual (`EN` | `中文` | `日本語`) engineering portfolio and interactive control hub connecting three production-grade AI infrastructure repositories and their live browser studios.

---

## Unified AI Infrastructure Suite & Verified Telemetry

| Repository | Live Interactive Studio | Core Architecture | Verified CI Benchmark Metrics |
| :--- | :--- | :--- | :--- |
| **[Aegis-Flow](https://github.com/MAZIYEkd/aegis-flow)** | [`maziyekd.github.io/aegis-flow/`](https://maziyekd.github.io/aegis-flow/) | Async Kahn Topological DAG Executor, 3-State Circuit Breaker, Semantic Complexity Router | **`2.75x`** p50 speedup (`91.86ms` vs `252.53ms`, 300 6-node runs) · **`100.0%`** vs `46.67%` completion @ `15%` HTTP-429 faults · **`-68.17%`** USD cost (`$0.0089` vs `$0.0279`) · `25/25` pytest |
| **[Prism-RAG](https://github.com/MAZIYEkd/prism-rag)** | [`maziyekd.github.io/prism-rag/`](https://maziyekd.github.io/prism-rag/) | Rank-Invariant Hybrid RRF (`k=60`), Script-Aware CJK Bigram Index, Atomic Claim Entailment Verifier | **`0.9518`** NDCG@5 & **`0.9800`** MRR (`+18.63` pts over BM25, `+2.94` pts over Dense; CJK **`0.933`** vs `0.375`) · **`1.00`** Hallucination Detection F1 (`0.9918` faithfulness) · `25/25` pytest |
| **[Sentinel-Eval](https://github.com/MAZIYEkd/sentinel-eval)** | [`maziyekd.github.io/sentinel-eval/`](https://maziyekd.github.io/sentinel-eval/) | Sub-Millisecond 3-Stage Streaming Firewall, Reversible Luhn HMAC PII Vault, CIDR/DNS SSRF Sandbox | **`0.856 ms`** p99 (`0.252 ms` p50) @ **`3,107 scans/sec`** · **`100%`** TPR / **`0.0%`** FPR across `1,200` OWASP & code payloads · **`100%`** Luhn PII round-trip fidelity |
| **[tokyogas_workshop_F](https://github.com/MAZIYEkd/tokyogas_workshop_F)** | [GitHub Source ↗](https://github.com/MAZIYEkd/tokyogas_workshop_F) | Tokyo Gas Winter Workshop — Team F Rapid Full-Stack Industry Prototype | Rapid domain problem framing, interactive UX dataflow & live sprint delivery |

---

## Key Interactive Capabilities

1. **Single-File Identity Switch (`src/config/profile.config.ts`)**
   Centralizes `displayName`, `githubHandle`, `alternateHandle`, `university`, `location`, contact links, trilingual bio, skill matrix, and suite URLs—allowing 5-second identity customization that propagates across the entire web UI and printable A4 resume.
2. **Full Idiomatic Trilingual Localization (`EN` | `中文` | `日本語`) + Obsidian Dark / Paper Light Theme**
   Engineered with authentic Japanese Big-Tech / AI Mega-Venture terminology (`AIシステム・LLMフルスタックエンジニア`, `マルチエージェントDAG実行基盤`, `ハイブリッド検索RAG`, `ゼロトラストLLMガードレール`), crisp Chinese systems phrasing, and Staff-level English technical prose.
3. **Interactive End-to-End AI Stack Architecture Blueprint**
   Clickable 5-stage lifecycle inspector (`Client Request → Sentinel-Eval Ingress Guard → Prism-RAG Hybrid RRF → Aegis-Flow Async DAG → Claim Grounding & Egress Rehydration`) revealing architectural trade-offs, core Python/TS modules, and visual ablation bars.
4. **Embedded 10-Second Live Pipeline Simulator**
   Execute deterministic end-to-end traces across 4 realistic scenarios (Multilingual Architecture Query, OWASP Prompt Injection + `169.254.169.254` SSRF Attack, Luhn PII Enterprise Refund Task, and `15%` HTTP-429 Multi-Agent Failover) with per-stage JSON telemetry packets.
5. **3 Expandable Staff-Level Engineering RFCs**
   - `RFC-001: Hybrid RRF k=60 vs Score Calibration Drift`
   - `RFC-002: 3-State Circuit Breaking in Async Agent DAGs`
   - `RFC-003: Sub-Millisecond Reversible PII Vaults & SSRF Tool Sandboxing`
6. **Keyboard-First `⌘K` / `Ctrl+K` Command Palette & Print-Perfect 1-Page A4 Resume (`@media print`)**
   Instant keyboard navigation and a 1-click ATS-clean A4 printable resume (`Resume` / `单页简历` / `職務経歴書`) in `EN`, `中文`, or `日本語`.

---

## Quickstart & Verification

```bash
# Install frontend dependencies
npm install

# Start local development server
npm run dev

# Type-check and build static GitHub Pages bundle (./dist with base: './')
npm run build

# Run automated portfolio & benchmark integrity checks
python -m pytest -v
```
