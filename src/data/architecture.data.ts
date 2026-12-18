import type { TrilingualText } from '../config/profile.config';

export interface BenchmarkBarComparison {
  id: string;
  metricName: TrilingualText;
  oursLabel: string;
  oursPercent: number;
  baselineLabel: string;
  baselinePercent: number;
  deltaBadge: string;
}

export interface ArchitectureStage {
  id: 'client-ingress' | 'sentinel-guard' | 'prism-hybrid' | 'aegis-dag' | 'claim-egress';
  stepNumber: string;
  shortLabel: TrilingualText;
  title: TrilingualText;
  subsystemBadge: string;
  metricPill: string;
  accent: 'slate' | 'amber' | 'emerald' | 'cyan' | 'violet';
  studioUrl: string;
  repoUrl: string;
  rationale: TrilingualText;
  naiveFailure: TrilingualText;
  modules: {
    path: string;
    role: TrilingualText;
  }[];
  benchmarks: BenchmarkBarComparison[];
}

export const ARCHITECTURE_STAGES: ArchitectureStage[] = [
  {
    id: 'client-ingress',
    stepNumber: '01',
    shortLabel: {
      en: 'Client Request',
      zh: '客户端入站请求',
      ja: 'クライアント要求',
    },
    title: {
      en: 'Typed Ingress Envelope & W3C Trace Context',
      zh: '强类型入站请求信封与全链路追踪上下文',
      ja: '型安全リクエストエンベロープ＆トレース伝播',
    },
    subsystemBadge: 'INGRESS GATEWAY',
    metricPill: 'Strict Pydantic v2',
    accent: 'slate',
    studioUrl: 'https://maziyekd.github.io/sentinel-eval/',
    repoUrl: 'https://github.com/MAZIYEkd/MAZIYEkd.github.io',
    rationale: {
      en: 'Assigns an immutable trace_id, tenant cost budget, locale hint (EN/ZH/JA), and session HMAC salt at the edge before any prompt bytes touch retrieval indexes or model providers.',
      zh: '在任何字节接触向量索引或上游大模型前，于边缘网关层绑定不可变 trace_id、租户预算上限、语种特征与会话级 HMAC 盐值，确保全链路确定性可回放。',
      ja: 'プロンプトが検索インデックスやLLM APIに到達する前に、不変のtrace_id・コスト上限・言語ヒント・セッションHMACソルトを付与し、全段の決定論的監査を保証。',
    },
    naiveFailure: {
      en: 'Untyped raw string forwarding leaks raw PII into application logs, loses per-stage latency attribution, and allows unbounded token spend on adversarial payloads.',
      zh: '裸字符串直传会导致原始敏感信息写入日志、无法定位各阶段尾延迟瓶颈，且恶意超长请求可直接击穿账单预算。',
      ja: '非構造化文字列の直接転送は、アプリログへの生PII漏洩、段階別レイテンシ計測の欠落、悪意ある長文によるトークン予算枯渇を引き起こす。',
    },
    modules: [
      {
        path: 'src/config/profile.config.ts',
        role: {
          en: 'Single-source suite routing, telemetry contracts & trilingual metadata',
          zh: '全套件路由契约、遥测元数据与三语配置中心',
          ja: 'スイート横断ルーティング・テレメトリ定義・3言語メタデータ管理',
        },
      },
      {
        path: 'sentinel_eval/schemas/envelope.py',
        role: {
          en: 'Strict Pydantic v2 request envelope, budget & trace context validation',
          zh: 'Pydantic v2 严格请求契约、预算配额与追踪上下文校验',
          ja: 'Pydantic v2による厳格なスキーマ・予算枠・トレース文脈検証',
        },
      },
    ],
    benchmarks: [
      {
        id: 'schema-overhead',
        metricName: {
          en: ' Automated CI Validation Coverage Across Suite',
          zh: '全套件自动化 CI 测试覆盖规模',
          ja: 'スイート全体の自動CIテスト検証数',
        },
        oursLabel: '85+ CI Tests (100% Pass)',
        oursPercent: 100,
        baselineLabel: 'Ad-hoc Manual Checks (0 CI)',
        baselinePercent: 18,
        deltaBadge: 'Deterministic CI',
      },
      {
        id: 'trilingual-parity',
        metricName: {
          en: 'Locale & CJK/Latin Encoding Parity',
          zh: 'EN / 中文 / 日本語 三语编码一致性',
          ja: 'EN / 中文 / 日本語 マルチロケール整合性',
        },
        oursLabel: '100% EN / ZH / JA Parity',
        oursPercent: 100,
        baselineLabel: 'ASCII-Only Pipeline (33%)',
        baselinePercent: 33,
        deltaBadge: '3x Locale Coverage',
      },
    ],
  },
  {
    id: 'sentinel-guard',
    stepNumber: '02',
    shortLabel: {
      en: 'Sentinel-Eval Ingress Guard',
      zh: 'Sentinel-Eval 零信任入站护栏',
      ja: 'Sentinel-Eval 入出力ガード',
    },
    title: {
      en: '3-Stage Sub-Millisecond Firewall & Luhn PII Vault',
      zh: '三级亚毫秒流式护栏与 Luhn 可逆 PII 保险箱',
      ja: '3段階サブミリ秒検査＆Luhn検証付き可逆PIIボールト',
    },
    subsystemBadge: 'SENTINEL-EVAL',
    metricPill: '0.856 ms p99 · 100% TPR',
    accent: 'amber',
    studioUrl: 'https://maziyekd.github.io/sentinel-eval/',
    repoUrl: 'https://github.com/MAZIYEkd/sentinel-eval',
    rationale: {
      en: 'Executes compiled Aho-Corasick / structural OWASP pattern analysis, CIDR/DNS SSRF tool-call sandboxing, and Luhn-checksummed HMAC PII tokenization in 0.252ms p50 / 0.856ms p99—avoiding 600ms+ secondary Judge-LLM calls.',
      zh: '在 0.252ms p50 / 0.856ms p99 内完成 OWASP 结构化注入语法拦截、内网 CIDR/元数据 SSRF 沙箱校验，以及带 Luhn 校验和的 HMAC 可逆 PII 令牌化，彻底告别 600ms+ 的高昂裁判模型延迟。',
      ja: 'p50 0.252ms / p99 0.856msでOWASP構造的インジェクション検査、CIDR/DNSベースのSSRFサンドボックス、Luhnチェックサム検証付きPIIトークン化を完了。600ms超の外部Judge LLM遅延を排除。',
    },
    naiveFailure: {
      en: 'Regex-only filters suffer high false positives on developer code/UUIDs, while LLM-as-a-Judge guardrails add >500ms latency and leak raw PII to third-party APIs before redaction.',
      zh: '纯正则过滤会在代码片段与 UUID 上产生大量误报；而依赖外部大模型做安全审查不仅增加 >500ms 延迟，更在脱敏前就将隐私数据泄露给了第三方接口。',
      ja: '単純な正規表現はUUIDやコード片で誤検知が多発し、Judge LLM方式は500ms以上の遅延増と外部APIへの生PII送信リスクを招く。',
    },
    modules: [
      {
        path: 'sentinel_eval/guardrails/cascade.py',
        role: {
          en: '3-stage streaming OWASP LLM Top-10 injection & jailbreak detector (3,107 scans/sec)',
          zh: '三级流式 OWASP LLM Top-10 提示词注入与越狱检测器 (3,107 次/秒)',
          ja: '3段階ストリーミングOWASPインジェクション検出器 (3,107 scans/sec)',
        },
      },
      {
        path: 'sentinel_eval/vault/pii_luhn_vault.py',
        role: {
          en: 'Modulo-10 Luhn verifier + session-scoped HMAC reversible token vault',
          zh: '模10 Luhn 校验器 + 会话级作用域 HMAC 可逆令牌保险箱',
          ja: 'Luhnチェックサム検証＋セッションスコープHMAC可逆PIIボールト',
        },
      },
      {
        path: 'sentinel_eval/sandbox/ssrf_guard.py',
        role: {
          en: 'Blocks RFC1918, loopback, IPv6-mapped & 169.254.169.254 cloud metadata tool URLs',
          zh: '阻断 RFC1918 内网、环回地址、IPv6 映射与 169.254.169.254 云元数据探测',
          ja: 'RFC1918私設IP・ループバック・169.254.169.254メタデータSSRFを遮断',
        },
      },
    ],
    benchmarks: [
      {
        id: 'owasp-tpr-fpr',
        metricName: {
          en: 'OWASP LLM Top-10 Detection Accuracy (1,200 Payloads)',
          zh: 'OWASP LLM Top-10 综合检出精准度 (1,200 条样本)',
          ja: 'OWASP LLM Top-10 検出精度 (1,200ペイロード)',
        },
        oursLabel: '100% TPR / 0.0% FPR',
        oursPercent: 100,
        baselineLabel: 'Naive Regex Filter (78.4% TPR / 9.2% FPR)',
        baselinePercent: 72,
        deltaBadge: '0.0% False Positives',
      },
      {
        id: 'guardrail-p99',
        metricName: {
          en: 'p99 Guardrail Overhead Budget (Lower is Faster)',
          zh: 'p99 安全护栏耗时占比（越短越快）',
          ja: 'p99 ガードレール遅延比較（短いほど高速）',
        },
        oursLabel: '0.856 ms p99 (0.252 ms p50)',
        oursPercent: 6,
        baselineLabel: 'Secondary Judge-LLM (~640 ms p99)',
        baselinePercent: 100,
        deltaBadge: '747x Lower Latency',
      },
    ],
  },
  {
    id: 'prism-hybrid',
    stepNumber: '03',
    shortLabel: {
      en: 'Prism-RAG Hybrid RRF',
      zh: 'Prism-RAG 混合检索 RRF',
      ja: 'Prism-RAG ハイブリッド検索',
    },
    title: {
      en: 'Rank-Invariant RRF (k=60) & CJK Bigram Hybrid Index',
      zh: '秩不变倒数排序融合 (RRF k=60) 与中日文二元组混合索引',
      ja: 'RRF融合 (k=60) ＆ CJKバイグラム多言語ハイブリッド検索',
    },
    subsystemBadge: 'PRISM-RAG',
    metricPill: '0.9518 NDCG@5 · 0.9800 MRR',
    accent: 'emerald',
    studioUrl: 'https://maziyekd.github.io/prism-rag/',
    repoUrl: 'https://github.com/MAZIYEkd/prism-rag',
    rationale: {
      en: 'Fuses CJK-bigram-aware BM25 lexical lists with dense semantic vectors via Reciprocal Rank Fusion (k=60), eliminating score-scale drift between unbounded BM25 IDF spikes and [-1, 1] cosine similarity.',
      zh: '结合支持中日文字符二元组的 BM25 稀疏索引与稠密语义向量，通过倒数排序融合 (RRF k=60) 按名次倒数聚合，彻底消除无界 BM25 分数与余弦相似度之间的量纲漂移。',
      ja: 'CJKバイグラム対応BM25と密ベクトル検索をReciprocal Rank Fusion (k=60) でランク統合。非有界なBM25スコアとコサイン類似度のスケール乖離による精度劣化を根絶。',
    },
    naiveFailure: {
      en: 'Whitespace BM25 collapses to 0.375 NDCG@5 on unsegmented Japanese/Chinese text, while pure dense embeddings miss exact error codes, RFC numbers, and API symbols.',
      zh: '传统按空格切词的 BM25 在无空格分隔的日文/中文语料上 NDCG@5 暴跌至 0.375；而纯向量检索则极易漏检精确报错码、RFC 编号与专有函数符号。',
      ja: '空白分割BM25は日本語・中国語でNDCG@5が0.375まで崩壊し、逆に密ベクトル単体ではエラーコードやAPI識別子の完全一致検索を取りこぼす。',
    },
    modules: [
      {
        path: 'prism_rag/retriever/hybrid_rrf.py',
        role: {
          en: 'Reciprocal Rank Fusion (k=60) combining sparse lexical + dense vector rankings',
          zh: '倒数排序融合引擎 (k=60)，无参数漂移整合稀疏与稠密排序列表',
          ja: '疎検索＋密ベクトルをスコア較正不要で統合するRRF (k=60) エンジン',
        },
      },
      {
        path: 'prism_rag/indexing/cjk_tokenizer.py',
        role: {
          en: 'Unicode script-aware Latin token + CJK overlapping character bigram analyzer',
          zh: 'Unicode 语种感知的拉丁词元 + 中日韩重叠字符二元组分词器',
          ja: 'Unicodeスクリプト判定による欧文トークン＋CJK文字バイグラム解析器',
        },
      },
    ],
    benchmarks: [
      {
        id: 'overall-ndcg5',
        metricName: {
          en: 'Multilingual Retrieval NDCG@5 (Overall Corpus)',
          zh: '多语言混合语料检索 NDCG@5',
          ja: '多言語コーパス全体 NDCG@5',
        },
        oursLabel: '0.9518 Hybrid RRF (0.9800 MRR)',
        oursPercent: 95.2,
        baselineLabel: '0.7655 Sparse BM25 (0.9224 Dense)',
        baselinePercent: 76.6,
        deltaBadge: '+18.63 pts vs BM25',
      },
      {
        id: 'cjk-ndcg5',
        metricName: {
          en: 'Chinese & Japanese (CJK) Query NDCG@5',
          zh: '中日文 (CJK) 专项查询 NDCG@5',
          ja: '日本語・中国語 (CJK) クエリ NDCG@5',
        },
        oursLabel: '0.933 CJK Hybrid RRF',
        oursPercent: 93.3,
        baselineLabel: '0.375 Whitespace BM25',
        baselinePercent: 37.5,
        deltaBadge: '+55.8 pts CJK Gain',
      },
    ],
  },
  {
    id: 'aegis-dag',
    stepNumber: '04',
    shortLabel: {
      en: 'Aegis-Flow Async DAG',
      zh: 'Aegis-Flow 异步 DAG 编排',
      ja: 'Aegis-Flow 非同期DAG実行',
    },
    title: {
      en: 'Topological Level-Set Executor, Router & 3-State Circuit Breaker',
      zh: '拓扑分层并发调度器、语义复杂度路由与三态熔断器',
      ja: 'トポロジカル並列DAG実行・複雑度ルーター・3状態サーキットブレーカー',
    },
    subsystemBadge: 'AEGIS-FLOW',
    metricPill: '2.75x Speedup · -68.17% Cost',
    accent: 'cyan',
    studioUrl: 'https://maziyekd.github.io/aegis-flow/',
    repoUrl: 'https://github.com/MAZIYEkd/aegis-flow',
    rationale: {
      en: 'Partitions multi-agent dependency graphs into concurrent Kahn topological waves, assigns sub-tasks to cost-optimal model tiers (-68.17% USD), and isolates HTTP-429 brownouts via a CLOSED/OPEN/HALF_OPEN circuit breaker.',
      zh: '将多智能体依赖图分解为最大并行度的 Kahn 拓扑波次，通过语义复杂度评分将轻量节点路由至高性价比模型（节省 68.17% 成本），并以三态熔断器在 15% HTTP-429 故障下维持 100.0% 完结率。',
      ja: '依存グラフをKahnのトポロジカル並列ウェーブに分解し、Semantic Routerでコストを68.17%削減。さらに3状態サーキットブレーカーで15% HTTP-429障害下でも完遂率100.0%を保証。',
    },
    naiveFailure: {
      en: 'Sequential agent chains waste 2.75x wall-clock time, hardcode frontier pricing on trivial extraction steps, and drop to 46.67% completion under 15% upstream rate-limit spikes.',
      zh: '传统串行 Agent 链条浪费 2.75 倍等待时间，在简单格式化节点上滥用昂贵旗舰模型，且在 15% 上游限流波动时完结率骤降至 46.67%。',
      ja: '逐次チェーン実行は2.75倍の遅延を生み、単純タスクにも高価な最上位モデルを浪費。さらに15%のレート制限発生時に完遂率が46.67%まで急落する。',
    },
    modules: [
      {
        path: 'aegis_flow/engine/dag_executor.py',
        role: {
          en: 'Kahn topological wave scheduler with asyncio.TaskGroup structured concurrency',
          zh: '基于 Kahn 拓扑波次与 asyncio 结构化并发的高吞吐 DAG 执行器',
          ja: 'Kahnトポロジカル階層分割とasyncio並列タスクスケジューラ',
        },
      },
      {
        path: 'aegis_flow/resilience/circuit_breaker.py',
        role: {
          en: 'Deterministic CLOSED -> OPEN -> HALF_OPEN provider health state machine',
          zh: '确定性 CLOSED -> OPEN -> HALF_OPEN 上游供应商健康熔断状态机',
          ja: 'CLOSED -> OPEN -> HALF_OPEN 3状態プロバイダ健全性ステートマシン',
        },
      },
      {
        path: 'aegis_flow/routing/complexity_router.py',
        role: {
          en: 'Token/reasoning complexity scorer routing nodes across Frontier vs Flash tiers',
          zh: '推理复杂度评估器，动态分发旗舰模型与高速轻量模型节点',
          ja: '推論複雑度スコアリングによるFrontier / Flash階層動的ルーティング',
        },
      },
    ],
    benchmarks: [
      {
        id: 'dag-p50-latency',
        metricName: {
          en: '6-Node Workflow p50 Execution Time (300 Runs, Lower is Faster)',
          zh: '6 节点工作流 p50 端到端耗时（300 次实测，越短越快）',
          ja: '6ノードDAG p50 実行時間（300回計測・短いほど高速）',
        },
        oursLabel: '91.86 ms Concurrent DAG',
        oursPercent: 36.4,
        baselineLabel: '252.53 ms Sequential Chain',
        baselinePercent: 100,
        deltaBadge: '2.75x p50 Speedup',
      },
      {
        id: 'fault-completion',
        metricName: {
          en: 'Workflow Completion Under 15% HTTP-429 Fault Injection',
          zh: '15% HTTP-429 限流故障注入下的工作流完结率',
          ja: '15% HTTP-429 障害注入下のワークフロー完遂率',
        },
        oursLabel: '100.0% With 3-State Circuit Breaker',
        oursPercent: 100,
        baselineLabel: '46.67% Without Circuit Breaker',
        baselinePercent: 46.7,
        deltaBadge: '+53.33 pts Resilience',
      },
      {
        id: 'token-cost',
        metricName: {
          en: 'Average Run USD Token Cost (Lower is Cheaper)',
          zh: '单次工作流平均美元成本（越低越优）',
          ja: '1実行あたり平均トークンコスト（低いほど高効率）',
        },
        oursLabel: '$0.0089 Semantic Router',
        oursPercent: 31.9,
        baselineLabel: '$0.0279 All-Frontier Baseline',
        baselinePercent: 100,
        deltaBadge: '-68.17% USD Cost',
      },
    ],
  },
  {
    id: 'claim-egress',
    stepNumber: '05',
    shortLabel: {
      en: 'Claim Grounding & Egress Rehydration',
      zh: '原子幻觉核查与出站 PII 还原',
      ja: 'クレーム含意検証＆PII再水和',
    },
    title: {
      en: 'Atomic Claim Entailment Verifier & Deterministic Vault Rehydration',
      zh: '原子命题蕴含忠实度核查与确定性 PII 保险箱出站还原',
      ja: '原子クレーム含意検証 (F1 1.00) ＆ 決定論的PIIボールト再水和',
    },
    subsystemBadge: 'PRISM + SENTINEL EGRESS',
    metricPill: '1.00 Hallucination F1 · 100% Fidelity',
    accent: 'violet',
    studioUrl: 'https://maziyekd.github.io/prism-rag/',
    repoUrl: 'https://github.com/MAZIYEkd/prism-rag',
    rationale: {
      en: 'Decomposes synthesized answers into atomic factual claims verified against retrieved spans (0.9918 faithfulness, 1.00 F1), then rehydrates authorized session PII placeholders (<PII_CC_01>) with 100% lossless accuracy.',
      zh: '在向客户端交付前，将生成文本拆解为原子事实命题并逐条对齐检索证据片段（平均忠实度 0.9918，幻觉检测 F1 1.00），最后在授权会话边界内以 100% 保真度还原 `<PII_CC_01>` 脱敏占位符。',
      ja: '生成回答を原子クレーム単位に分解して検索スパンとの含意関係を検証（平均忠実度 0.9918、幻覚検出 F1 1.00）。最後に認可済みセッション境界内で `<PII_CC_01>` トークンを100%無欠損で復元。',
    },
    naiveFailure: {
      en: 'Unverified RAG pipelines silently emit plausible unsupported numbers, while one-way masking (`****`) breaks downstream enterprise workflows that require exact customer identifiers back.',
      zh: '缺乏出站核查的 RAG 往往会编造看似合理的虚假数字；而不可逆的 `****` 掩码则会破坏企业工单与账单系统对精确客户标识的下游闭环处理。',
      ja: '未検証RAGはもっともらしい未根拠数値を出力し、不可逆な伏字マスク (`****`) は正確な顧客識別子を必要とする業務システムの後続処理を破綻させる。',
    },
    modules: [
      {
        path: 'prism_rag/verification/claim_verifier.py',
        role: {
          en: 'Atomic sentence/clause decomposition & evidence entailment scorer (1.00 F1)',
          zh: '原子命题拆解与检索证据蕴含对齐评分器 (幻觉检测 F1 1.00)',
          ja: '原子クレーム分解＆検索エビデンス含意スコアラ (幻覚検出 F1 1.00)',
        },
      },
      {
        path: 'sentinel_eval/vault/rehydrator.py',
        role: {
          en: 'Constant-time session token verification & 100% lossless PII rehydration',
          zh: '常量时间会话签名核验与 100% 无损敏感实体出站重水合',
          ja: '定数時間セッション署名検証＆100%無欠損PII再水和エンジン',
        },
      },
    ],
    benchmarks: [
      {
        id: 'hallucination-f1',
        metricName: {
          en: 'Unsupported Claim / Hallucination Detection F1',
          zh: '无证据支撑命题 / 幻觉检测 F1 分数',
          ja: '未根拠クレーム（ハルシネーション）検出 F1',
        },
        oursLabel: '1.00 F1 (0.9918 Mean Faithfulness)',
        oursPercent: 100,
        baselineLabel: '0.64 F1 Document-Level Cosine Heuristic',
        baselinePercent: 64,
        deltaBadge: '1.00 Hallucination F1',
      },
      {
        id: 'pii-rehydration',
        metricName: {
          en: 'Luhn PII Vault Round-Trip Rehydration Fidelity',
          zh: 'Luhn PII 保险箱往返重水合保真度',
          ja: 'Luhn PIIボールト往復再水和フィデリティ',
        },
        oursLabel: '100.0% Lossless Round-Trip',
        oursPercent: 100,
        baselineLabel: '0.0% Irreversible Masking (****)',
        baselinePercent: 8,
        deltaBadge: '100% Lossless Vault',
      },
    ],
  },
];
