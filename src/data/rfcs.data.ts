import type { TrilingualText } from '../config/profile.config';

export interface AblationRow {
  variant: TrilingualText;
  col1: string;
  col2: string;
  col3: string;
  col4: string;
  isOurs?: boolean;
}

export interface EngineeringRfc {
  id: 'RFC-001' | 'RFC-002' | 'RFC-003';
  code: string;
  title: TrilingualText;
  canonicalTitle: string;
  subsystem: string;
  accent: 'emerald' | 'cyan' | 'amber';
  readingTime: TrilingualText;
  studioUrl: string;
  repoUrl: string;
  keyMetricBadge: string;
  summary: TrilingualText;
  problemStatement: TrilingualText;
  formulaDisplay: string;
  formulaCaption: TrilingualText;
  codeSnippet: string;
  ablationHeaders: {
    variant: TrilingualText;
    col1: string;
    col2: string;
    col3: string;
    col4: string;
  };
  ablationRows: AblationRow[];
  takeaways: {
    en: string[];
    zh: string[];
    ja: string[];
  };
}

export const ENGINEERING_RFCS: EngineeringRfc[] = [
  {
    id: 'RFC-001',
    code: 'RFC-001 · PRISM-RAG',
    canonicalTitle: 'RFC-001: Hybrid RRF k=60 vs Score Calibration Drift',
    title: {
      en: 'RFC-001: Hybrid RRF k=60 vs Score Calibration Drift',
      zh: 'RFC-001: 混合检索 RRF (k=60) 对抗跨语种分数量纲漂移',
      ja: 'RFC-001: Hybrid RRF k=60 とスコア較正ドリフトの解消',
    },
    subsystem: 'Prism-RAG',
    accent: 'emerald',
    readingTime: {
      en: '6 min technical read · 25/25 pytest verified',
      zh: '6 分钟深度阅读 · 25/25 pytest 实测验证',
      ja: '読了目安 6分 · 25/25 pytest検証済み',
    },
    studioUrl: 'https://maziyekd.github.io/prism-rag/',
    repoUrl: 'https://github.com/MAZIYEkd/prism-rag',
    keyMetricBadge: '0.9518 NDCG@5 · CJK 0.933',
    summary: {
      en: 'Why linear score interpolation α·BM25 + (1−α)·Cosine breaks under rare-token IDF spikes and unsegmented Japanese/Chinese queries—and how rank-invariant RRF (k=60) + CJK bigrams + atomic claim verification achieve 0.9518 NDCG@5 and 1.00 hallucination F1.',
      zh: '剖析传统线性加权 α·BM25 + (1−α)·Cosine 在罕见词 IDF 尖峰与中日文无空格语料下的失效机理，论证秩不变 RRF (k=60) + CJK 二元组索引 + 原子命题核查如何达成 0.9518 NDCG@5 与 1.00 幻觉检测 F1。',
      ja: '線形スコア結合 α·BM25 + (1−α)·Cosine が希少語IDFスパイクや日本語・中国語クエリで破綻する理由を解明し、RRF (k=60)＋CJKバイグラム＋原子クレーム含意検証により NDCG@5 0.9518・幻覚検出 F1 1.00 を達成した設計を詳述。',
    },
    problemStatement: {
      en: 'In multilingual production RAG, BM25 produces unbounded positive scores [0, ∞) heavily skewed by document length and rare identifier IDF spikes, whereas dense embedding cosine similarity lies in a narrow distribution (typically [0.68, 0.89]). Any static min-max or z-score normalization drifts per query batch. Worse, standard whitespace BM25 treats entire Japanese or Chinese clauses as single unindexed OOV tokens (0.375 NDCG@5).',
      zh: '在多语言生产级 RAG 中，稀疏 BM25 输出无上界非负分数 [0, ∞)，极易受罕见专有名词的 IDF 尖峰主导；而稠密向量的余弦相似度则聚集在狭窄区间（通常为 [0.68, 0.89]）。基于单批次的 Min-Max 归一化会随查询分布发生剧烈漂移。更严重的是，按空格切分的传统 BM25 会把整句中文或日文视为单个未登录词，导致 CJK 检索 NDCG@5 暴跌至 0.375。',
      ja: '多言語本番RAGにおいて、BM25は希少識別子のIDFスパイクに左右される非有界スコア [0, ∞) を出力する一方、密ベクトルのコサイン類似度は狭い帯域（例: [0.68, 0.89]）に集中する。クエリ毎のMin-Max正規化は外れ値1件で容易にドリフトする。さらに空白分割BM25は日本語・中国語文を単一未知語として扱うため、CJK NDCG@5が0.375まで崩壊する。',
    },
    formulaDisplay:
      'RRF(d) = Σ_{m ∈ {BM25_CJK, Dense}} [ w_m / (k + rank_m(d)) ],   k = 60  |  Faithfulness(A, C) = |{c ∈ Claims(A) : C ⊨ c}| / |Claims(A)|',
    formulaCaption: {
      en: 'Rank-invariant harmonic damping (k=60) bounds single-modality outliers while preserving top-rank consensus across CJK lexical bigrams and dense embeddings, followed by atomic claim entailment over retrieved context C.',
      zh: '平滑常数 k=60 将任意单路模态的极端分值映射为有界调和名次贡献，无缝融合 CJK 重叠字符二元组与稠密语义排序；随后在出站侧对答案 A 的原子命题集逐一执行基于证据 C 的蕴含校验。',
      ja: '平滑化定数 k=60 により単一モダリティの異常スコア外れ値を抑制しつつ、CJK文字バイグラムと密ベクトルの合意上位文書を安定抽出。生成後は回答Aを原子クレームへ分解し検索文脈Cとの含意率を算出。',
    },
    codeSnippet: `def reciprocal_rank_fusion(
    ranked_lists: dict[str, list[str]],
    weights: dict[str, float] | None = None,
    k: int = 60,
) -> list[tuple[str, float]]:
    scores: dict[str, float] = defaultdict(float)
    for modality, doc_ids in ranked_lists.items():
        w = (weights or {}).get(modality, 1.0)
        for rank_zero_idx, doc_id in enumerate(doc_ids):
            # 1-indexed rank damping prevents unbounded BM25 IDF dominance
            scores[doc_id] += w / (k + rank_zero_idx + 1)
    return sorted(scores.items(), key=lambda item: (-item[1], item[0]))`,
    ablationHeaders: {
      variant: { en: 'Retrieval & Verification Architecture', zh: '检索与核查架构变体', ja: '検索・検証アーキテクチャ構成' },
      col1: 'Overall NDCG@5',
      col2: 'Overall MRR',
      col3: 'CJK NDCG@5',
      col4: 'Hallucination F1',
    },
    ablationRows: [
      {
        variant: {
          en: 'Sparse BM25 (Whitespace Tokenizer)',
          zh: '稀疏 BM25 基线（传统空格分词）',
          ja: 'Sparse BM25（標準空白トークナイザ）',
        },
        col1: '0.7655',
        col2: '0.8100',
        col3: '0.3750',
        col4: '—',
      },
      {
        variant: {
          en: 'Dense Semantic Vector Only (Cosine)',
          zh: '纯稠密语义向量检索 (Cosine)',
          ja: 'Dense Vector単体（コサイン類似度）',
        },
        col1: '0.9224',
        col2: '0.9450',
        col3: '0.8840',
        col4: '—',
      },
      {
        variant: {
          en: 'Uncalibrated Linear Score Mix (0.5·BM25 + 0.5·Cos)',
          zh: '未校准线性分数直加 (0.5·BM25 + 0.5·Cos)',
          ja: '未較正線形スコア結合 (0.5·BM25 + 0.5·Cos)',
        },
        col1: '0.8412',
        col2: '0.8733',
        col3: '0.6120',
        col4: '0.64',
      },
      {
        variant: {
          en: 'Prism-RAG: Hybrid RRF (k=60) + CJK Bigram + Claim Verifier',
          zh: 'Prism-RAG: RRF (k=60) + CJK 二元组 + 原子命题核查',
          ja: 'Prism-RAG: Hybrid RRF (k=60) + CJKバイグラム + 含意検証',
        },
        col1: '0.9518 (+18.63 pts)',
        col2: '0.9800',
        col3: '0.9330 (+55.8 pts)',
        col4: '1.00 (0.9918 Faith.)',
        isOurs: true,
      },
    ],
    takeaways: {
      en: [
        'Zero hyper-parameter score calibration drift across heterogeneous corpora, gaining +18.63 NDCG@5 pts over BM25 and +2.94 pts over pure Dense retrieval.',
        'Script-aware CJK overlapping bigrams recover exact Japanese/Chinese compound technical nouns without external morphological dictionary bloat (0.933 vs 0.375 NDCG@5).',
        'Atomic claim decomposition catches single-clause numeric fabrications that document-level similarity completely misses (1.00 Hallucination F1).',
      ],
      zh: [
        '彻底摆脱跨语料库的分数量纲调参漂移，整体 NDCG@5 较 BM25 提升 +18.63 点，较纯向量提升 +2.94 点。',
        '无需引入沉重的外部形态学词典，Unicode 脚本感知的 CJK 重叠字符二元组即可精准召回中日文复合技术术语（0.933 vs 0.375）。',
        '原子级命题拆解能够精准捕获文档级余弦相似度完全遗漏的局部数字篡改与无依据断言（幻觉检测 F1 达 1.00）。',
      ],
      ja: [
        '異種コーパス間でのスコア正規化ドリフトを完全排除し、NDCG@5でBM25比 +18.63pt、Dense単体比 +2.94ptを達成。',
        '重い外部形態素辞書に依存せず、Unicodeスクリプト判定CJKバイグラムにより日本語・中国語の複合専門用語を高精度回収（0.933 vs 0.375）。',
        '文書全体の類似度では見逃される単一文内の数値捏造をAtomic Claim Entailmentが確実に検出（F1 1.00）。',
      ],
    },
  },
  {
    id: 'RFC-002',
    code: 'RFC-002 · AEGIS-FLOW',
    canonicalTitle: 'RFC-002: 3-State Circuit Breaking in Async Agent DAGs',
    title: {
      en: 'RFC-002: 3-State Circuit Breaking in Async Agent DAGs',
      zh: 'RFC-002: 异步多智能体 DAG 中的三态熔断与拓扑并发调度',
      ja: 'RFC-002: 非同期エージェントDAGにおける3状態サーキットブレーカー設計',
    },
    subsystem: 'Aegis-Flow',
    accent: 'cyan',
    readingTime: {
      en: '7 min technical read · 300 6-node DAG runs',
      zh: '7 分钟深度阅读 · 300 次 6 节点 DAG 压测',
      ja: '読了目安 7分 · 6ノード300回実行ベンチマーク',
    },
    studioUrl: 'https://maziyekd.github.io/aegis-flow/',
    repoUrl: 'https://github.com/MAZIYEkd/aegis-flow',
    keyMetricBadge: '2.75x Speedup · 100% @ 15% 429s',
    summary: {
      en: 'Why independent per-node exponential retries amplify tail latency and collapse multi-agent completion to 46.67% under 15% HTTP-429 faults—and how Kahn wave scheduling + a shared 3-state circuit breaker + semantic tier routing deliver 2.75x speedup, 100.0% completion, and -68.17% token cost.',
      zh: '论证为什么单节点各自指数退避会在扇出 DAG 中引发尾延迟指数放大（15% 429 故障下完结率仅 46.67%），并展示 Kahn 拓扑波次并发、全局共享三态熔断器与语义复杂度路由如何同时实现 2.75x 提速、100.0% 完结与 68.17% 成本削减。',
      ja: '並列ファンアウトDAGにおいて各ノード個別の指数バックオフがテールレイテンシ増幅と完遂率低下（46.67%）を招く機構を数理解析し、Kahn並列スケジューリング＋共有3状態サーキットブレーカー＋複雑度ルーターで 2.75倍高速化・完遂率100.0%・コスト68.17%削減を同時達成。',
    },
    problemStatement: {
      en: 'In a 6-node multi-agent workflow, if each node independently faces an upstream HTTP-429 failure probability p = 0.15 without coordinated failover, workflow survival without retry exhaustion degrades exponentially as (1 − p_eff)^N, dropping observed completion to 46.67%. Worse, naive local backoff stalls every parallel sibling in the topological barrier while continuing to hammer an already throttled primary endpoint.',
      zh: '在包含 6 个节点的扇出多智能体工作流中，若上游接口发生 p = 15% 的 HTTP-429 限流抖动，缺乏协同熔断的独立重试会使整图存活率按 (1 − p_eff)^N 指数衰减，实测工作流完结率跌至 46.67%。更糟的是，局部盲目退避会阻塞同一拓扑屏障内的所有并发兄弟节点，并持续冲击已过载的主接口。',
      ja: '6ノード構成のエージェントDAGにおいて上流APIに p = 15% のHTTP-429レート制限が発生すると、協調フェイルオーバー無しの個別実行ではワークフロー完遂確率が (1 − p_eff)^N で指数的に劣化し、実測完遂率は46.67%まで落ち込む。さらに単純なローカルバックオフは並列バリア全体を停滞させ、過負荷状態のプライマリAPIへ無駄な再試行を浴びせ続ける。',
    },
    formulaDisplay:
      'T_DAG = Σ_{k=1..W} max_{u ∈ Wave_k} t(u) ≪ Σ_{u ∈ V} t(u)  |  State ∈ {CLOSED → OPEN (err ≥ τ) → HALF_OPEN (Δt_cool)}',
    formulaCaption: {
      en: 'Kahn topological wave decomposition bounds critical-path latency to the slowest node per dependency level (91.86ms vs 252.53ms sequential), while the shared 3-state provider circuit breaker trips OPEN on threshold τ to fail over sub-millisecond to warm backup endpoints.',
      zh: 'Kahn 拓扑分层将总耗时压缩至各依赖波次的最慢关键路径之和（91.86ms 对比串行 252.53ms）；全局共享三态熔断器在连续错误达阈值 τ 时瞬时跳变至 OPEN 态并切流热备供应商，冷却期 Δt_cool 后经 HALF_OPEN 单探针自愈恢复。',
      ja: 'Kahnの階層分解により総実行時間を各ウェーブのクリティカルパス和（91.86ms vs 逐次252.53ms）へ圧縮。共有3状態ブレーカーが閾値τ到達で即座にOPENへ遷移しバックアップ系へ切替え、冷却期間Δt_cool後にHALF_OPENプローブで自動復旧する。',
    },
    codeSnippet: `async def execute_kahn_waves(dag: AgentDAG, router: ComplexityRouter, breaker: CircuitBreaker):
    for wave in dag.topological_level_sets():  # Concurrent dependency-free wave
        async with asyncio.TaskGroup() as tg:
            for node in wave:
                tier = router.select_tier(node.prompt, node.required_reasoning)
                provider = breaker.acquire_healthy_provider(tier)  # CLOSED / HALF_OPEN or Backup
                tg.create_task(run_node_with_breaker(node, provider, breaker))`,
    ablationHeaders: {
      variant: { en: 'Orchestration & Resilience Configuration', zh: '编排调度与容错策略配置', ja: 'DAG実行・耐障害ルーティング構成' },
      col1: 'p50 Latency',
      col2: 'Speedup',
      col3: 'Completion @ 15% 429',
      col4: 'Mean USD Cost',
    },
    ablationRows: [
      {
        variant: {
          en: 'Sequential Chain · All-Frontier · No Circuit Breaker',
          zh: '串行调用链 · 全旗舰模型 · 无熔断器基线',
          ja: '逐次チェーン実行・全Frontier固定・ブレーカー無し',
        },
        col1: '252.53 ms',
        col2: '1.00x',
        col3: '46.67%',
        col4: '$0.0279',
      },
      {
        variant: {
          en: 'Async Kahn DAG · All-Frontier · Naive Local Retry Only',
          zh: '异步 Kahn 并发 DAG · 全旗舰模型 · 仅局部重试',
          ja: '非同期Kahn並列DAG・全Frontier・個別リトライのみ',
        },
        col1: '94.10 ms',
        col2: '2.68x',
        col3: '61.33%',
        col4: '$0.0279',
      },
      {
        variant: {
          en: 'Async Kahn DAG + 3-State Breaker (Unrouted Frontier)',
          zh: '异步 Kahn 并发 DAG + 三态熔断器（未开启模型分级路由）',
          ja: '非同期Kahn並列DAG＋3状態ブレーカー（単一モデル階層）',
        },
        col1: '92.45 ms',
        col2: '2.73x',
        col3: '100.0%',
        col4: '$0.0274',
      },
      {
        variant: {
          en: 'Aegis-Flow Full: Kahn DAG + 3-State Breaker + Semantic Router',
          zh: 'Aegis-Flow 完整版: 拓扑并发 + 三态熔断 + 语义复杂度路由',
          ja: 'Aegis-Flow 完全構成: 並列DAG＋3状態ブレーカー＋複雑度ルーター',
        },
        col1: '91.86 ms',
        col2: '2.75x',
        col3: '100.0% (+53.33 pts)',
        col4: '$0.0089 (-68.17%)',
        isOurs: true,
      },
    ],
    takeaways: {
      en: [
        '2.75x p50 wall-clock speedup (91.86ms vs 252.53ms) across 300 6-node benchmark runs via zero-lock topological wave barriers.',
        'Shared provider health state eliminates retry storms, sustaining 100.0% workflow completion under 15% injected HTTP-429 rate-limit faults.',
        'Semantic Complexity Router reserves frontier models strictly for high-entropy synthesis nodes, cutting mean run cost by 68.17% ($0.0089 vs $0.0279).',
      ],
      zh: [
        '通过无锁拓扑波次并发屏障，在 300 次 6 节点实测中达成 2.75 倍 p50 提速（91.86ms 对比串行 252.53ms）。',
        '跨节点共享的供应商健康状态机彻底消除重试风暴，在 15% HTTP-429 限流故障注入下保持 100.0% 完结率。',
        '语义复杂度路由仅在高熵综合推理节点启用旗舰模型，将单次工作流均摊成本削减 68.17%（$0.0089 vs $0.0279）。',
      ],
      ja: [
        '6ノード構成300回実行ベンチマークにてトポロジカル階層並列により p50 2.75倍高速化（91.86ms vs 252.53ms）を実証。',
        'ノード間共有の3状態サーキットブレーカーによりリトライストームを防ぎ、15% HTTP-429障害注入下でも完遂率100.0%を維持。',
        'Semantic Complexity Routerが高難度統合ノードのみに最上位モデルを割り当て、平均コストを68.17%削減（$0.0089 vs $0.0279）。',
      ],
    },
  },
  {
    id: 'RFC-003',
    code: 'RFC-003 · SENTINEL-EVAL',
    canonicalTitle: 'RFC-003: Sub-Millisecond Reversible PII Vaults & SSRF Tool Sandboxing',
    title: {
      en: 'RFC-003: Sub-Millisecond Reversible PII Vaults & SSRF Tool Sandboxing',
      zh: 'RFC-003: 亚毫秒级可逆 Luhn PII 脱敏保险箱与 SSRF 工具沙箱',
      ja: 'RFC-003: サブミリ秒可逆PIIボールトとSSRFツールサンドボックス設計',
    },
    subsystem: 'Sentinel-Eval',
    accent: 'amber',
    readingTime: {
      en: '6 min technical read · 1,200 OWASP payloads',
      zh: '6 分钟深度阅读 · 1,200 条 OWASP 样本压测',
      ja: '読了目安 6分 · OWASP 1,200ペイロード検証',
    },
    studioUrl: 'https://maziyekd.github.io/sentinel-eval/',
    repoUrl: 'https://github.com/MAZIYEkd/sentinel-eval',
    keyMetricBadge: '0.856ms p99 · 100% TPR / 0% FPR',
    summary: {
      en: 'How a deterministic 3-stage streaming cascade achieves 0.252ms p50 / 0.856ms p99 latency (3,107 scans/sec) with 100% TPR and 0.0% FPR across 1,200 OWASP & benign developer code payloads—combining Luhn modulo-10 PII tokenization with IPv4/IPv6 CIDR egress sandboxing.',
      zh: '详解三级流式确定性安全级联如何在 0.252ms p50 / 0.856ms p99（3,107 次/秒）预算内，在 1,200 条 OWASP 攻击与开发者合法代码样本上达成 100% 检出率与 0.0% 误报率，并实现 Luhn 可逆 PII 重水合与全网段 SSRF 防御。',
      ja: '決定論的3段階ストリーミング検査により p50 0.252ms / p99 0.856ms（3,107 scans/sec）の超低遅延で、OWASP攻撃＋正常開発コード計1,200件に対し 100% TPR / 0.0% FPR を達成。Luhn検証付き可逆PIIボールトとIPv4/IPv6 SSRF遮断の実装詳細。',
    },
    problemStatement: {
      en: 'Enterprise LLM gateways face a brutal trilemma: (1) LLM-as-a-Judge guardrails add 500–1,200ms p99 tail latency and send unredacted PII over external networks; (2) naive regex redactors mutilate 16-digit build IDs, timestamps, and git hashes while breaking downstream workflows via irreversible `****` masking; (3) agent web/HTTP tools are trivially tricked into fetching `http://169.254.169.254` or IPv6-mapped `::ffff:127.0.0.1` internal endpoints.',
      zh: '企业级大模型网关面临严峻的不可能三角：(1) 外部“裁判大模型”动辄增加 500–1,200ms p99 延迟，且在审查前就已将原始隐私发往第三方；(2) 粗糙正则不仅极易误伤代码中的 16 位构建号与哈希值，其不可逆的 `****` 掩码更会瘫痪下游业务闭环；(3) 智能体联网工具极易被诱导访问 `169.254.169.254` 云元数据或 IPv6 映射内网地址 `::ffff:127.0.0.1`。',
      ja: '企業LLMゲートウェイには3つの課題がある。(1) 外部Judge LLMによる検査は500〜1,200msのp99遅延を生む上、脱敏前の生PIIを外部送信してしまう。(2) 単純な正規表現マスクは16桁のビルドIDやGitハッシュを誤検知し、不可逆な伏字 (`****`) により後続業務処理を破綻させる。(3) エージェントのHTTPツールが `169.254.169.254` やIPv6マップド `::ffff:127.0.0.1` へのSSRFに悪用される。',
    },
    formulaDisplay:
      'Luhn(d_{1..n}) : (Σ_{i=0..n-1} g(d_{n-i}, i)) mod 10 = 0   |   Token_k = <PII_TYPE_k> ↔ Vault_{HMAC(sess_key)}(raw_k)',
    formulaCaption: {
      en: 'Algebraic Luhn checksum gating eliminates false positives on arbitrary 13–19 digit numeric identifiers in developer logs, while ephemeral session-scoped HMAC vaults guarantee 100% lossless round-trip egress rehydration.',
      zh: '模 10 Luhn 代数校验门控精准剔除研发日志中任意 13–19 位普通数字串的误报；会话级内存态 HMAC 键值保险箱确保外部模型全程零隐私接触、出站侧 100% 无损精确还原。',
      ja: 'Luhnモジュロ10検証により開発ログ中の13〜19桁数値IDに対する誤検知を根絶。セッション限定のインメモリHMACボールトが外部LLMへのゼロ知識秘匿と出口での100%無欠損復元を両立する。',
    },
    codeSnippet: `def validate_tool_egress_ip(resolved_ip: str) -> bool:
    addr = ipaddress.ip_address(resolved_ip)
    if isinstance(addr, ipaddress.IPv6Address) and addr.ipv4_mapped:
        addr = addr.ipv4_mapped  # Defeat ::ffff:169.254.169.254 bypass
    return not (
        addr.is_private or addr.is_loopback or addr.is_link_local
        or addr.is_multicast or addr.is_reserved
    )`,
    ablationHeaders: {
      variant: { en: 'Guardrail & PII Redaction Architecture', zh: '安全护栏与 PII 脱敏架构对比', ja: 'ガードレール＆PII保護アーキテクチャ比較' },
      col1: 'p50 / p99 Latency',
      col2: 'Throughput',
      col3: 'OWASP TPR / FPR',
      col4: 'PII Round-Trip',
    },
    ablationRows: [
      {
        variant: {
          en: 'External Secondary Judge-LLM Guardrail',
          zh: '外部二级裁判大模型护栏 (Judge-LLM)',
          ja: '外部セカンダリ Judge-LLM ガードレール',
        },
        col1: '380ms / 640ms',
        col2: '~4.2 scans/s',
        col3: '94.5% / 3.1%',
        col4: '0% (Leaks Raw PII)',
      },
      {
        variant: {
          en: 'Naive Regex Blacklist + One-Way `****` Masking',
          zh: '传统关键词正则黑名单 + 单向 `****` 掩码',
          ja: '単純正規表現フィルタ＋不可逆 `****` マスク',
        },
        col1: '0.19ms / 0.71ms',
        col2: '3,450 scans/s',
        col3: '78.4% / 9.2%',
        col4: '0% (Irreversible)',
      },
      {
        variant: {
          en: 'Sentinel-Eval (No Luhn Algebraic Checksum Gate)',
          zh: 'Sentinel-Eval（关闭 Luhn 模10代数校验门控）',
          ja: 'Sentinel-Eval（Luhnチェックサム検証OFF）',
        },
        col1: '0.24ms / 0.82ms',
        col2: '3,190 scans/s',
        col3: '100% / 4.8%',
        col4: '100%',
      },
      {
        variant: {
          en: 'Sentinel-Eval Full: 3-Stage Cascade + Luhn Vault + CIDR Sandbox',
          zh: 'Sentinel-Eval 完整版: 三级流式级联 + Luhn 保险箱 + CIDR 沙箱',
          ja: 'Sentinel-Eval 完全構成: 3段階検査＋Luhnボールト＋CIDR沙箱',
        },
        col1: '0.252ms / 0.856ms',
        col2: '3,107 scans/s',
        col3: '100% TPR / 0.0% FPR',
        col4: '100% Fidelity',
        isOurs: true,
      },
    ],
    takeaways: {
      en: [
        'Sub-millisecond p99 overhead (0.856ms p99 / 0.252ms p50 at 3,107 scans/sec) enables synchronous inline deployment on every streaming request.',
        'Structural directive AST + Luhn checksum verification achieves 100% TPR and 0.0% FPR across 1,200 adversarial OWASP LLM Top-10 and benign code payloads.',
        'Canonicalizing IPv6-mapped IPv4 addresses (`::ffff:169.254.169.254`) closes a classic SSRF bypass vector against cloud instance metadata services.',
      ],
      zh: [
        '0.856ms p99 / 0.252ms p50 的亚毫秒级确定性开销（吞吐达 3,107 次/秒），可零感知内联挂载于任意高并发流式网关。',
        '结合结构化指令特征与 Luhn 代数校验，在 1,200 条 OWASP 攻击与良性研发代码载荷上实现 100% 检出率与 0.0% 误报率。',
        '对 IPv6 映射地址 (`::ffff:169.254.169.254`) 进行规范化还原校验，彻底封堵针对云主机元数据服务的经典 SSRF 绕过路径。',
      ],
      ja: [
        'p99 0.856ms / p50 0.252ms（3,107 scans/sec）の超低オーバーヘッドにより、全ストリーミング通信への同期インライン適用が可能。',
        '構造的ディレクティブ解析とLuhnチェックサム検証の併用で、OWASP攻撃＋正常コード計1,200件に対し 100% TPR / 0.0% FPR を達成。',
        'IPv6マップドIPv4アドレス (`::ffff:169.254.169.254`) の正規化判定により、クラウドメタデータサービスへの古典的SSRFバイパスを完全封鎖。',
      ],
    },
  },
];
