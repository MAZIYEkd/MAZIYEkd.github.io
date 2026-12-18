/**
 * ============================================================================
 * 5-SECOND SINGLE-FILE IDENTITY SWITCH (`src/config/profile.config.ts`)
 * ============================================================================
 * To re-brand this entire portfolio (Navbar, Hero, Studios, Command Palette,
 * Footer, and Printable 1-Page A4 Resume across EN / 中文 / 日本語):
 *   1. Change `displayName`     (line 24) -> Your full name
 *   2. Change `githubHandle`    (line 25) -> Your primary GitHub username
 *   3. Change `alternateHandle` (line 26) -> Optional alias (or "" to hide)
 *   4. Change `email`           (line 29) -> Your contact email address
 * Run `npm run build` — every link, badge, and A4 resume updates automatically.
 * ============================================================================
 */

export type Locale = 'en' | 'zh' | 'ja';

export interface TrilingualText {
  en: string;
  zh: string;
  ja: string;
}

export const IDENTITY = {
  displayName: 'MA ZIYE',
  githubHandle: 'MAZIYEkd',
  alternateHandle: 'bbchanchannel',
  university: 'Kyushu University · M.S. Student',
  location: 'Fukuoka / Tokyo, Japan (UTC+9)',
  // Leave empty to hide the email button and resume line; set to your real address to show it.
  email: '',
} as const;

const handleLower = IDENTITY.githubHandle.toLowerCase();
export const PAGES_ROOT_URL =
  handleLower === 'maziyekd'
    ? 'https://maziyekd.github.io'
    : `https://${handleLower}.github.io`;
export const GITHUB_ROOT_URL = `https://github.com/${IDENTITY.githubHandle}`;

export interface SuiteNavItem {
  id: 'hub' | 'aegis' | 'prism' | 'sentinel';
  label: TrilingualText;
  shortTag: string;
  url: string;
  repoUrl: string;
  active?: boolean;
}

export interface TelemetryMetricCard {
  id: string;
  value: string;
  unitBadge: string;
  label: TrilingualText;
  detail: TrilingualText;
  sourceProject: string;
  accent: 'cyan' | 'emerald' | 'amber' | 'violet';
}

export interface FlagshipProject {
  id: 'aegis-flow' | 'prism-rag' | 'sentinel-eval';
  name: string;
  codeName: string;
  accent: 'cyan' | 'emerald' | 'amber';
  studioUrl: string;
  repoUrl: string;
  category: TrilingualText;
  tagline: TrilingualText;
  summary: TrilingualText;
  headlineMetrics: {
    value: string;
    label: TrilingualText;
  }[];
  verifiedBullets: {
    en: string[];
    zh: string[];
    ja: string[];
  };
  techStack: string[];
  testBadge: string;
}

export interface PrototypeProject {
  id: string;
  name: string;
  repoUrl: string;
  badge: TrilingualText;
  title: TrilingualText;
  description: TrilingualText;
  highlights: {
    en: string[];
    zh: string[];
    ja: string[];
  };
  techStack: string[];
}

export interface SkillGroup {
  id: string;
  category: TrilingualText;
  items: string[];
  note: TrilingualText;
}

export const PROFILE_CONFIG = {
  ...IDENTITY,
  pagesRootUrl: `${PAGES_ROOT_URL}/`,
  githubProfileUrl: GITHUB_ROOT_URL,

  localizedName: {
    en: IDENTITY.displayName,
    zh: `${IDENTITY.displayName} (马子业)`,
    ja: `${IDENTITY.displayName}`,
  } as TrilingualText,

  roleTitle: {
    en: 'AI Systems & LLM Full-Stack Engineer',
    zh: 'AI 系统与大模型全栈工程师',
    ja: 'AIシステム・LLMフルスタックエンジニア',
  } as TrilingualText,

  availabilityPill: {
    en: 'Open to AI Systems & Full-Stack Engineering Roles',
    zh: '求职中 · AI 系统与大模型全栈工程方向',
    ja: 'AIシステム・LLMフルスタック職を志望',
  } as TrilingualText,

  universityLocalized: {
    en: 'Kyushu University · M.S. Student',
    zh: '九州大学 · 硕士研究生',
    ja: '九州大学大学院 修士課程',
  } as TrilingualText,

  locationLocalized: {
    en: 'Fukuoka / Tokyo, Japan (UTC+9)',
    zh: '日本 福冈 / 东京 (UTC+9)',
    ja: '日本 福岡 / 東京 (UTC+9)',
  } as TrilingualText,

  heroHeadline: {
    en: 'Deterministic Reliability, Retrieval Precision, and Sub-Millisecond Guardrails for Production AI.',
    zh: '构建具备确定性容错、高精度混合检索与亚毫秒级安全护栏的生产级 AI 系统底座。',
    ja: '本番AIに決定論的な耐障害性・高精度ハイブリッド検索・サブミリ秒ガードレールを実装する。',
  } as TrilingualText,

  trilingualBio: {
    en: 'M.S. student at Kyushu University engineering end-to-end LLM infrastructure across Python asyncio backends and high-density TypeScript telemetry consoles. Focused on eliminating the three primary failure modes of production agent systems: cascading rate-limit collapses in DAG execution, uncalibrated hybrid retrieval & unverified claims, and high-latency PII/injection guardrails.',
    zh: '九州大学硕士在读，专注于高性能 Python 异步推理后端与高密度 TypeScript 可观测工作台的全栈研发。致力于从系统工程层面攻克生产级 Agent 的三大核心瓶颈：并发 DAG 限流雪崩、混合检索分数失准与幻觉校验缺失、以及高延迟的提示词注入与 PII 隐私护栏。',
    ja: '九州大学大学院 修士課程在籍。Python非同期バックエンドと高密度TypeScript観測コンソールを横断し、本番LLM基盤をフルスタックで設計・実装。エージェントDAGのレート制限連鎖障害、ハイブリッド検索のスコア較正ドリフトとハルシネーション検証、高遅延なPII・インジェクション防御という3大課題を定量ベンチマーク駆動で解決する。',
  } as TrilingualText,

  suiteLinks: [
    {
      id: 'hub',
      shortTag: '00 · HUB',
      label: {
        en: 'Portfolio Hub',
        zh: '总览主页 Hub',
        ja: 'ポートフォリオ Hub',
      },
      url: 'https://maziyekd.github.io/',
      repoUrl: `${GITHUB_ROOT_URL}/${IDENTITY.githubHandle}.github.io`,
      active: true,
    },
    {
      id: 'aegis',
      shortTag: '01 · ORCHESTRATION',
      label: {
        en: 'Aegis-Flow Studio',
        zh: 'Aegis-Flow 编排工作台',
        ja: 'Aegis-Flow Studio',
      },
      url: 'https://maziyekd.github.io/aegis-flow/',
      repoUrl: 'https://github.com/MAZIYEkd/aegis-flow',
    },
    {
      id: 'prism',
      shortTag: '02 · RETRIEVAL',
      label: {
        en: 'Prism-RAG Workbench',
        zh: 'Prism-RAG 检索实验台',
        ja: 'Prism-RAG Workbench',
      },
      url: 'https://maziyekd.github.io/prism-rag/',
      repoUrl: 'https://github.com/MAZIYEkd/prism-rag',
    },
    {
      id: 'sentinel',
      shortTag: '03 · SECURITY',
      label: {
        en: 'Sentinel-Eval Console',
        zh: 'Sentinel-Eval 安全控制台',
        ja: 'Sentinel-Eval Console',
      },
      url: 'https://maziyekd.github.io/sentinel-eval/',
      repoUrl: 'https://github.com/MAZIYEkd/sentinel-eval',
    },
  ] as SuiteNavItem[],

  verifiedTelemetry: [
    {
      id: 'dag-speedup',
      value: '2.75x',
      unitBadge: '91.86ms p50',
      label: {
        en: 'DAG Speedup',
        zh: '异步 DAG 加速比',
        ja: 'マルチエージェントDAG高速化',
      },
      detail: {
        en: '91.86ms vs 252.53ms sequential across 300 6-node runs · -68.17% USD token cost',
        zh: '300次6节点实测 91.86ms vs 串行 252.53ms · 语义路由降低 68.17% 成本',
        ja: '6ノード300回計測で91.86ms vs 逐次252.53ms · トークンコスト -68.17%削減',
      },
      sourceProject: 'Aegis-Flow',
      accent: 'cyan',
    },
    {
      id: 'hybrid-rag',
      value: '0.952',
      unitBadge: '0.9518 NDCG@5',
      label: {
        en: 'NDCG@5 Hybrid RAG',
        zh: '混合检索 RRF 精度',
        ja: 'ハイブリッド検索RAG NDCG@5',
      },
      detail: {
        en: '0.9800 MRR (+18.63 pts over BM25) · CJK 0.933 vs 0.375 · 1.00 Hallucination F1',
        zh: 'MRR 0.9800 (+18.63 pts 超越 BM25) · 中日文 CJK 0.933 · 幻觉检测 F1 1.00',
        ja: 'MRR 0.9800 (BM25比 +18.63pt) · CJK 0.933 vs 0.375 · 幻覚検出 F1 1.00',
      },
      sourceProject: 'Prism-RAG',
      accent: 'emerald',
    },
    {
      id: 'p99-firewall',
      value: '0.86ms',
      unitBadge: '0.856ms p99',
      label: {
        en: 'p99 Firewall Latency',
        zh: 'p99 零信任护栏延迟',
        ja: 'ゼロトラストLLMガードレール p99',
      },
      detail: {
        en: '0.252ms p50 · 3,107 scans/sec · 100% TPR / 0.0% FPR across 1,200 OWASP payloads',
        zh: '0.252ms p50 · 3,107 次扫描/秒 · 1,200 条 OWASP 载荷 100% 检出 / 0.0% 误报',
        ja: '0.252ms p50 · 3,107 scans/sec · OWASP 1,200件で100% TPR / 0.0% FPR達成',
      },
      sourceProject: 'Sentinel-Eval',
      accent: 'amber',
    },
    {
      id: 'ci-tests',
      value: '85+',
      unitBadge: 'GitHub Actions CI',
      label: {
        en: 'Automated CI Tests',
        zh: '自动化 CI 验证测试',
        ja: '自動CIテスト・再現性ベンチマーク',
      },
      detail: {
        en: 'Deterministic pytest suites + reproducible JSON benchmark harnesses across all repos',
        zh: '全仓库 pytest 确定性回归测试与可复现基准测试流水线全绿通过',
        ja: '全リポジトリでpytest自動検証・再現可能な定量ベンチマークCIを完備',
      },
      sourceProject: 'Full Suite',
      accent: 'violet',
    },
  ] as TelemetryMetricCard[],

  flagshipProjects: [
    {
      id: 'aegis-flow',
      name: 'Aegis-Flow',
      codeName: 'SYS-01 · ASYNC DAG RUNTIME',
      accent: 'cyan',
      studioUrl: 'https://maziyekd.github.io/aegis-flow/',
      repoUrl: 'https://github.com/MAZIYEkd/aegis-flow',
      testBadge: '25/25 pytest passing',
      category: {
        en: 'Fault-Tolerant Multi-Agent DAG Execution Engine',
        zh: '高容错异步多智能体 DAG 编排执行引擎',
        ja: '耐障害マルチエージェントDAG実行基盤',
      },
      tagline: {
        en: 'Topological level-set concurrency, 3-state circuit breaking, and complexity-aware model routing.',
        zh: '拓扑分层并发调度、三态自适应熔断器与语义复杂度分级模型路由。',
        ja: 'トポロジカル並列スケジューリング、3状態サーキットブレーカー、複雑度適応モデルルーティング。',
      },
      summary: {
        en: 'Eliminates sequential bottlenecks and HTTP-429 cascading failures in multi-step LLM workflows via asyncio Kahn level-sets, deterministic state-machine failover, and token budget routing.',
        zh: '通过 Kahn 拓扑分层异步并发、三态熔断自动降级切换与语义复杂度路由，彻底解决多智能体工作流的串行高延迟与上游 HTTP-429 限流雪崩。',
        ja: 'Kahnのトポロジカル階層並列実行、3状態サーキットブレーカーによる自動フェイルオーバー、複雑度ルーターにより、逐次ボトルネックとHTTP-429連鎖障害を解消。',
      },
      headlineMetrics: [
        {
          value: '2.75x',
          label: {
            en: 'p50 Speedup (91.86ms vs 252.53ms)',
            zh: 'p50 加速比 (91.86ms vs 252.53ms)',
            ja: 'p50 高速化 (91.86ms vs 252.53ms)',
          },
        },
        {
          value: '100.0%',
          label: {
            en: 'Completion @ 15% 429 Faults (vs 46.67%)',
            zh: '15% 限流故障下完结率 (对比 46.67%)',
            ja: '15% 429障害下の完遂率 (従来 46.67%)',
          },
        },
        {
          value: '-68.17%',
          label: {
            en: 'Mean Cost ($0.0089 vs $0.0279)',
            zh: '单次均摊成本 ($0.0089 vs $0.0279)',
            ja: '平均コスト削減 ($0.0089 vs $0.0279)',
          },
        },
      ],
      verifiedBullets: {
        en: [
          '2.75x p50 DAG speedup (91.86ms vs 252.53ms sequential) measured across 300 6-node DAG runs.',
          '100.0% vs 46.67% workflow completion under 15% HTTP-429 fault injection via 3-State Circuit Breaker.',
          '-68.17% average USD token cost ($0.0089 vs $0.0279) via Semantic Complexity Router · 25/25 pytest passing.',
        ],
        zh: [
          '在 300 次 6 节点工作流基准实测中实现 2.75x p50 延迟加速（91.86ms 对比串行 252.53ms）。',
          '在 15% HTTP-429 限流故障注入下，三态熔断器保障 100.0% 任务完结率（无熔断基线仅 46.67%）。',
          '语义复杂度路由器将平均调用成本从 $0.0279 降至 $0.0089（节省 68.17%）· 25/25 pytest 全部通过。',
        ],
        ja: [
          '6ノード構成300回ベンチマークにて p50 レイテンシ 2.75倍高速化（91.86ms vs 逐次 252.53ms）を達成。',
          '15% HTTP-429 障害注入下で3状態サーキットブレーカーにより完遂率 100.0%（ベースライン 46.67%）を維持。',
          'Semantic Complexity Routerにより平均コストを $0.0279 から $0.0089 へ 68.17%削減・25/25 pytest合格。',
        ],
      },
      techStack: ['Python 3.11', 'asyncio', 'FastAPI', 'Pydantic v2', 'React 18', 'TypeScript', 'DAG Telemetry'],
    },
    {
      id: 'prism-rag',
      name: 'Prism-RAG',
      codeName: 'SYS-02 · HYBRID RRF & VERIFICATION',
      accent: 'emerald',
      studioUrl: 'https://maziyekd.github.io/prism-rag/',
      repoUrl: 'https://github.com/MAZIYEkd/prism-rag',
      testBadge: '25/25 pytest passing',
      category: {
        en: 'Multilingual Hybrid Retrieval & Claim Grounding Engine',
        zh: '多语言混合检索 RRF 与原子级幻觉核查引擎',
        ja: '多言語ハイブリッド検索RAG・クレーム含意検証基盤',
      },
      tagline: {
        en: 'Rank-invariant Reciprocal Rank Fusion (k=60), CJK bigram indexing, and atomic claim entailment.',
        zh: '秩不变倒数排序融合 (RRF k=60)、中日文字符二元组分词索引与原子命题蕴含核查。',
        ja: 'スコア較正不要のRRF融合 (k=60)、CJK文字バイグラム索引、原子クレーム単位の含意検証。',
      },
      summary: {
        en: 'Bridges sparse lexical precision and dense semantic recall across English, Chinese, and Japanese corpora while enforcing sentence-level evidence attribution with 1.00 hallucination F1.',
        zh: '消除英文与中日文混合语料中稀疏检索与稠密向量的分数量纲漂移，并通过原子级命题证据对齐实现 1.00 的幻觉检测 F1 分数。',
        ja: '英語・中国語・日本語コーパスにおける疎検索と密ベクトルのスコア分布乖離をRRFで解消し、文単位のエビデンス帰属検証で幻覚検出 F1 1.00を実現。',
      },
      headlineMetrics: [
        {
          value: '0.9518',
          label: {
            en: 'NDCG@5 (0.9800 MRR · +18.63 pts vs BM25)',
            zh: 'NDCG@5 (0.9800 MRR · 超 BM25 +18.63 pts)',
            ja: 'NDCG@5 (0.9800 MRR · BM25比 +18.63pt)',
          },
        },
        {
          value: '0.933',
          label: {
            en: 'CJK NDCG@5 (vs 0.375 Sparse BM25)',
            zh: '中日文 CJK NDCG@5 (对比 BM25 0.375)',
            ja: 'CJK NDCG@5 (標準BM25の0.375から大幅改善)',
          },
        },
        {
          value: '1.00 F1',
          label: {
            en: 'Hallucination Detection (0.9918 Faithfulness)',
            zh: '幻觉检测 F1 (平均忠实度 0.9918)',
            ja: 'ハルシネーション検出 F1 (忠実度 0.9918)',
          },
        },
      ],
      verifiedBullets: {
        en: [
          '0.9518 NDCG@5 & 0.9800 MRR (+18.63 NDCG@5 pts over Sparse BM25, +2.94 pts over Dense Vector).',
          'CJK-aware bigram indexing lifts Chinese/Japanese NDCG@5 to 0.933 vs 0.375 whitespace BM25.',
          '1.00 Hallucination Detection F1 (0.9918 mean grounded faithfulness) via Atomic Claim Entailment Verifier · 25/25 pytest passing.',
        ],
        zh: [
          '取得 0.9518 NDCG@5 与 0.9800 MRR（较稀疏 BM25 提升 +18.63 个百分点，较纯稠密向量提升 +2.94 点）。',
          'CJK 二元组感知分词将中日文跨语言查询 NDCG@5 提升至 0.933（传统空白分词 BM25 仅为 0.375）。',
          '原子命题蕴含核查器达成 1.00 幻觉检测 F1 与 0.9918 平均证据忠实度 · 25/25 pytest 全部通过。',
        ],
        ja: [
          'NDCG@5 0.9518・MRR 0.9800を達成（Sparse BM25比 +18.63pt、Dense Vector単体比 +2.94pt向上）。',
          'CJKバイグラム索引により日本語・中国語クエリのNDCG@5を0.375（空白分割BM25）から0.933へ改善。',
          'Atomic Claim Entailment検証器により幻覚検出 F1 1.00（平均忠実度 0.9918）を達成・25/25 pytest合格。',
        ],
      },
      techStack: ['Python 3.11', 'BM25 + CJK Bigram', 'Dense Embeddings', 'RRF (k=60)', 'Claim Entailment', 'React 18', 'TypeScript'],
    },
    {
      id: 'sentinel-eval',
      name: 'Sentinel-Eval',
      codeName: 'SYS-03 · ZERO-TRUST LLM FIREWALL',
      accent: 'amber',
      studioUrl: 'https://maziyekd.github.io/sentinel-eval/',
      repoUrl: 'https://github.com/MAZIYEkd/sentinel-eval',
      testBadge: 'OWASP 1,200-Payload Verified',
      category: {
        en: 'Sub-Millisecond Streaming Guardrails & Reversible PII Vault',
        zh: '亚毫秒级流式零信任护栏与可逆 PII 脱敏保险箱',
        ja: 'サブミリ秒・ゼロトラストLLMガードレール＆可逆PIIボールト',
      },
      tagline: {
        en: '0.856ms p99 3-stage security cascade, Luhn-verified PII tokenization, and SSRF tool sandboxing.',
        zh: '0.856ms p99 三级流式安全级联、Luhn 校验可逆 PII 令牌化与 SSRF 工具调用沙箱。',
        ja: 'p99 0.856msの3段階ストリーミング検査、Luhn検証付き可逆PIIトークン化、SSRFツールサンドボックス。',
      },
      summary: {
        en: 'Enforces OWASP LLM Top-10 ingress/egress security without external judge-LLM latency penalties, pairing 3,107 scans/sec throughput with 100% lossless PII round-trip rehydration.',
        zh: '无需高延迟外部裁判模型，以 3,107 次/秒吞吐量拦截 OWASP LLM Top-10 注入与内网 SSRF 探测，并实现 100% 无损的 Luhn PII 往返还原。',
        ja: '高遅延な外部Judge LLMに依存せず、毎秒3,107スキャンのスループットでOWASP LLM Top-10攻撃とSSRFを遮断し、100%無欠損のPII再水和を実現。',
      },
      headlineMetrics: [
        {
          value: '0.856 ms',
          label: {
            en: 'p99 Latency (0.252ms p50 · 3,107 scans/s)',
            zh: 'p99 延迟 (0.252ms p50 · 3,107 扫描/秒)',
            ja: 'p99 遅延 (0.252ms p50 · 3,107 scans/s)',
          },
        },
        {
          value: '100% / 0%',
          label: {
            en: 'TPR / FPR across 1,200 OWASP Payloads',
            zh: '1,200 条载荷 100% 检出率 / 0.0% 误报率',
            ja: '1,200件検査で 100% TPR / 0.0% FPR',
          },
        },
        {
          value: '100%',
          label: {
            en: 'Luhn PII Vault Round-Trip Fidelity',
            zh: 'Luhn PII 保险箱往返还原保真度',
            ja: 'Luhn PIIボールト往復復元精度',
          },
        },
      ],
      verifiedBullets: {
        en: [
          '0.856 ms p99 (0.252 ms p50) 3-stage streaming guardrail latency at 3,107 scans/sec throughput.',
          '100% TPR / 0.0% FPR across 1,200 OWASP LLM Top-10 adversarial & benign developer code payloads.',
          '100% Luhn PII Vault round-trip rehydration fidelity + CIDR/DNS egress sandboxing against cloud metadata SSRF.',
        ],
        zh: [
          '三级流式安全护栏实现 0.856 ms p99（0.252 ms p50）极低延迟，吞吐量达 3,107 次扫描/秒。',
          '在 1,200 条 OWASP LLM Top-10 攻击载荷与良性代码样本上达成 100% 检出率 (TPR) 与 0.0% 误报率 (FPR)。',
          '基于 Luhn 校验与 HMAC 会话保险箱实现 100% PII 往返还原保真度，并阻断云元数据内网 SSRF 绕过。',
        ],
        ja: [
          '3段階ストリーミング検査により p99 0.856ms（p50 0.252ms）、スループット 3,107 scans/sec を記録。',
          'OWASP LLM Top-10攻撃および正常コード計1,200ペイロードで 100% TPR / 0.0% FPR を達成。',
          'Luhn検証付きPIIボールトで往復再水和100%精度を実現し、クラウドメタデータ等へのSSRFを完全遮断。',
        ],
      },
      techStack: ['Python 3.11', 'OWASP LLM Top-10', 'Luhn HMAC Vault', 'SSRF CIDR Sandbox', 'FastAPI', 'React 18', 'TypeScript'],
    },
  ] as FlagshipProject[],

  additionalPrototypes: [
    {
      id: 'tokyogas-workshop-f',
      name: 'tokyogas_workshop_F',
      repoUrl: 'https://github.com/MAZIYEkd/tokyogas_workshop_F',
      badge: {
        en: 'INDUSTRY WORKSHOP PROTOTYPE · TEAM F',
        zh: '企业实战工作坊原型 · TEAM F',
        ja: '産業ワークショップ迅速開発プロトタイプ · TEAM F',
      },
      title: {
        en: 'Tokyo Gas Winter Workshop — Team F Rapid Industry Prototype',
        zh: '东京燃气 (Tokyo Gas) 冬季工作坊 — Team F 行业快速原型系统',
        ja: '東京ガス 冬季ワークショップ — Team F 産業課題解決プロトタイプ',
      },
      description: {
        en: 'Collaborative full-stack product prototype engineered under tight workshop sprint constraints for Tokyo Gas, translating domain operational requirements into a shippable interactive workflow.',
        zh: '在东京燃气冬季高强度冲刺工作坊中与 Team F 协作交付的全栈行业原型，将能源与现场业务痛点快速转化为可交互、可验证的工程闭环方案。',
        ja: '東京ガス冬季ワークショップにてTeam Fとして短期間の集中スプリントで設計・実装したフルスタックプロトタイプ。現場ドメイン課題を即座に動作するインタラクティブUIとデータフローへ昇華。',
      },
      highlights: {
        en: [
          'Rapid problem framing, data modeling, and end-to-end UI delivery under live enterprise mentorship.',
          'Cross-functional bilingual/Japanese engineering presentation and iterative stakeholder validation.',
        ],
        zh: [
          '在企业导师实时评审下完成业务建模、数据流设计与端到端交互界面快速交付。',
          '全日文跨职能团队敏捷协作、技术路演与利益相关方迭代验证。',
        ],
        ja: [
          '企業メンターとのリアルタイム壁打ちを通じた要件定義・データモデリング・E2Eプロトタイプ実装。',
          '限られたスプリント時間内でのチーム開発リードとビジネス価値・技術実現性の両面プレゼンテーション。',
        ],
      },
      techStack: ['Rapid Prototyping', 'Full-Stack Web', 'Domain UX Workflow', 'Team Sprint Engineering'],
    },
  ] as PrototypeProject[],

  skillMatrix: [
    {
      id: 'ai-systems',
      category: {
        en: 'AI Systems & Agent Infrastructure',
        zh: 'AI 系统与多智能体架构',
        ja: 'AIシステム・エージェント基盤',
      },
      items: [
        'Async DAG Orchestration',
        '3-State Circuit Breakers',
        'Semantic Model Routing',
        'Tool-Use Sandboxing',
        'Streaming Token Telemetry',
        'Prompt / Context Engineering',
      ],
      note: {
        en: 'Deterministic fault recovery, tail-latency control, and cost-optimal tiering.',
        zh: '确定性故障自愈、尾延迟收敛与成本最优分级调度。',
        ja: '決定論的フェイルオーバー、テールレイテンシ制御、コスト最適ルーティング。',
      },
    },
    {
      id: 'rag-eval',
      category: {
        en: 'Retrieval, Evaluation & LLM Security',
        zh: '混合检索、评测与大模型安全',
        ja: 'ハイブリッド検索RAG・評価・LLMセキュリティ',
      },
      items: [
        'Reciprocal Rank Fusion (RRF)',
        'BM25 + CJK Bigram Indexing',
        'Dense Vector & Reranking',
        'Atomic Claim Entailment',
        'OWASP LLM Top-10 Guardrails',
        'Reversible Luhn PII Vaults',
      ],
      note: {
        en: 'NDCG@k / MRR ablation harnesses, faithfulness scoring, and zero-trust ingress/egress.',
        zh: 'NDCG@k / MRR 消融基准、证据忠实度核查与零信任进出站过滤。',
        ja: 'NDCG@k / MRR定量評価、エビデンス含意検証、ゼロトラスト入出力検査。',
      },
    },
    {
      id: 'backend-infra',
      category: {
        en: 'Backend, Distributed Systems & CI',
        zh: '后端工程、分布式系统与 CI/CD',
        ja: 'バックエンド・分散システム・CI/CD',
      },
      items: [
        'Python 3.11+ (asyncio)',
        'FastAPI & Pydantic v2',
        'REST / SSE Streaming APIs',
        'pytest & Benchmark Harnesses',
        'GitHub Actions CI/CD',
        'Docker & Linux Tooling',
      ],
      note: {
        en: 'Type-safe schemas, reproducible benchmark artifacts, and zero-flakiness automated tests.',
        zh: '严格类型契约、可复现基准报告与零脆弱性自动化测试流水线。',
        ja: '型安全なAPIスキーマ設計、再現可能なベンチマーク基盤、堅牢な自動テスト。',
      },
    },
    {
      id: 'frontend-ux',
      category: {
        en: 'Frontend & Observability Workbenches',
        zh: '现代前端与可观测工程工作台',
        ja: 'フロントエンド・観測コンソール開発',
      },
      items: [
        'TypeScript 5 (Strict)',
        'React 18 & Vite 6',
        'Interactive DAG / Trace UIs',
        'Design Systems & CSS Tokens',
        'Keyboard-First UX (⌘K)',
        'Trilingual i18n (EN/ZH/JA)',
      ],
      note: {
        en: 'Staff-grade developer tools, sub-frame interactive visualizers, and print-perfect layouts.',
        zh: '高信息密度开发者控制台、实时追踪可视化与印刷级响应式排版。',
        ja: '高密度エンジニアリングUI、リアルタイムトレース可視化、多言語対応設計。',
      },
    },
  ] as SkillGroup[],

  spokenLanguages: [
    {
      code: 'EN',
      label: { en: 'English', zh: '英语 (English)', ja: '英語 (English)' },
      level: {
        en: 'Technical & Academic Working Proficiency (Papers, RFCs, Code Reviews)',
        zh: '流利学术与工程工作语言（论文写作、架构 RFC、代码评审）',
        ja: 'ビジネス・学術レベル（技術RFC執筆・英語論文・コードレビュー）',
      },
    },
    {
      code: '中文',
      label: { en: 'Chinese (Mandarin)', zh: '中文 (普通话)', ja: '中国語 (標準語)' },
      level: {
        en: 'Native Speaker',
        zh: '母语 (Native)',
        ja: 'ネイティブ',
      },
    },
    {
      code: '日本語',
      label: { en: 'Japanese', zh: '日语 (日本語)', ja: '日本語' },
      level: {
        en: 'Graduate Research & Enterprise Engineering in Japan (Kyushu Univ. / Tokyo Gas Workshop)',
        zh: '日本大学院科研与企业工程实战流利交流（九州大学 / 东京燃气工作坊）',
        ja: '日本の大学院研究・企業ワークショップ開発での実務遂行（九州大学 / 東京ガスWS）',
      },
    },
  ],

  timeline: [
    {
      period: 'M.S. (In Progress)',
      org: {
        en: 'Kyushu University (九州大学)',
        zh: '九州大学 (Kyushu University)',
        ja: '九州大学大学院 (Kyushu University)',
      },
      role: {
        en: 'M.S. Student',
        zh: '硕士研究生',
        ja: '修士課程',
      },
      location: {
        en: 'Fukuoka, Japan',
        zh: '日本 福冈',
        ja: '福岡県福岡市',
      },
      bullets: {
        en: [
          'Research and systems engineering in reliable LLM orchestration, multilingual hybrid information retrieval, and deterministic evaluation pipelines.',
          'Architected the open-source 3-pillar production AI infrastructure suite (Aegis-Flow, Prism-RAG, Sentinel-Eval) backed by 85+ automated CI tests.',
        ],
        zh: [
          '专注于高可靠大模型智能体编排、多语言混合信息检索与确定性安全评测管线的研究与系统实现。',
          '独立设计并开源三大生产级 AI 基础设施套件（Aegis-Flow、Prism-RAG、Sentinel-Eval），配备 85+ 自动化 CI 测试与完整消融实验。',
        ],
        ja: [
          '高信頼LLMオーケストレーション、多言語ハイブリッド情報検索、決定論的評価・セキュリティ基盤の研究およびシステム実装に従事。',
          '本番指向の3大AIインフラ基盤（Aegis-Flow / Prism-RAG / Sentinel-Eval）を設計・OSS公開し、85件以上の自動CIテストで品質を保証。',
        ],
      },
    },
    {
      period: 'Winter Workshop',
      org: {
        en: 'Tokyo Gas Co., Ltd. — Winter Engineering Workshop (Team F)',
        zh: '东京燃气 (Tokyo Gas) — 冬季工程实战工作坊 (Team F)',
        ja: '東京ガス株式会社 — 冬季ワークショップ (Team F)',
      },
      role: {
        en: 'Team F Member · Prototype (`tokyogas_workshop_F`)',
        zh: 'Team F 成员 · 原型开发 (`tokyogas_workshop_F`)',
        ja: 'Team F メンバー · プロトタイプ開発 (`tokyogas_workshop_F`)',
      },
      location: {
        en: 'Tokyo, Japan',
        zh: '日本 东京',
        ja: '東京都',
      },
      bullets: {
        en: [
          'Collaborated in Team F to scope, build, and pitch an end-to-end interactive web prototype addressing real operational workflows (`github.com/MAZIYEkd/tokyogas_workshop_F`).',
        ],
        zh: [
          '作为 Team F 成员围绕真实产业运营场景完成需求收敛、全栈原型开发与最终方案路演 (`github.com/MAZIYEkd/tokyogas_workshop_F`)。',
        ],
        ja: [
          'Team Fとして実業務の課題解決に向けた要件整理からE2Eプロトタイプ実装・最終発表までを完遂 (`github.com/MAZIYEkd/tokyogas_workshop_F`)。',
        ],
      },
    },
  ],
} as const;
