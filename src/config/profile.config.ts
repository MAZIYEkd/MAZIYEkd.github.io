/**
 * ============================================================================
 * 5-SECOND SINGLE-FILE IDENTITY SWITCH (`src/config/profile.config.ts`)
 * ============================================================================
 * To re-brand this entire portfolio (Navbar, Hero, Tools, Command Palette,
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
  university: 'M.S. Student @ Kyushu University',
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
  id: 'hub' | 'kv-lab' | 'trace-diff' | 'aegis-flow' | 'prism-rag' | 'sentinel-eval';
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
}

export interface FeaturedToolProject {
  id: 'kv-lab' | 'trace-diff';
  name: string;
  studioUrl: string;
  repoUrl: string;
  badge: string;
  methodologyTag: TrilingualText;
  category: TrilingualText;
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
  limitationsNote: TrilingualText;
  techStack: string[];
}

export interface FlagshipProject {
  id: 'aegis-flow' | 'prism-rag' | 'sentinel-eval';
  name: string;
  codeName: string;
  studioUrl: string;
  repoUrl: string;
  methodologyTag: TrilingualText;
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
  methodologyTag: TrilingualText;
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
    zh: IDENTITY.displayName,
    ja: IDENTITY.displayName,
  } as TrilingualText,

  roleTitle: {
    en: 'AI Systems & LLM Infrastructure Engineering',
    zh: 'AI 系统与大模型基础设施工程',
    ja: 'AIシステム・LLM基盤エンジニアリング',
  } as TrilingualText,

  availabilityPill: {
    en: 'M.S. Student @ Kyushu University',
    zh: '九州大学硕士研究生',
    ja: '九州大学大学院 修士課程',
  } as TrilingualText,

  universityLocalized: {
    en: 'M.S. Student @ Kyushu University',
    zh: '九州大学 · 硕士研究生',
    ja: '九州大学大学院 修士課程',
  } as TrilingualText,

  locationLocalized: {
    en: 'Fukuoka / Tokyo, Japan (UTC+9)',
    zh: '日本 福冈 / 东京 (UTC+9)',
    ja: '日本 福岡 / 東京 (UTC+9)',
  } as TrilingualText,

  trilingualBio: {
    en: 'M.S. student at Kyushu University building small, inspectable tools for LLM inference and distributed debugging. My recent work focuses on exact analytical KV-cache & roofline modeling (kv-lab), local-first OpenTelemetry/Chrome trace diffing (trace-diff), and three offline systems labs covering async DAG failover, multilingual RRF retrieval, and rule-based guardrails.',
    zh: '九州大学硕士在读，习惯把大模型系统里容易含糊的问题做成小而清楚、能直接打开验证的工具。近期主力作品包括基于公开硬件参数的 KV 缓存与 Roofline 计算器（kv-lab）、纯浏览器端本地运行的 OTel/Chrome Trace 关键路径对比分析器（trace-diff），以及三个覆盖异步 DAG 容错、多语言 RRF 检索与规则护栏的实验仓库。',
    ja: '九州大学大学院 修士課程。LLM推論や分散デバッグで曖昧になりがちな部分を、小さく透明性の高いツールに落とし込むことを重視しています。直近では、公開仕様値ベースのKVキャッシュ・Roofline解析ツール（kv-lab）と、ブラウザ完結のOTel/Chromeトレース差分アナライザ（trace-diff）、さらに非同期DAG耐障害・多言語RRF検索・ルールベースガードレールの実験群を作っています。',
  } as TrilingualText,

  suiteLinks: [
    {
      id: 'hub',
      shortTag: '00 · Hub',
      label: { en: 'Portfolio Hub', zh: '主页', ja: 'Hub' },
      url: 'https://maziyekd.github.io/',
      repoUrl: `${GITHUB_ROOT_URL}/${IDENTITY.githubHandle}.github.io`,
      active: true,
    },
    {
      id: 'kv-lab',
      shortTag: '01 · Inference',
      label: { en: 'kv-lab', zh: 'kv-lab', ja: 'kv-lab' },
      url: 'https://maziyekd.github.io/kv-lab/',
      repoUrl: 'https://github.com/MAZIYEkd/kv-lab',
    },
    {
      id: 'trace-diff',
      shortTag: '02 · Profiling',
      label: { en: 'trace-diff', zh: 'trace-diff', ja: 'trace-diff' },
      url: 'https://maziyekd.github.io/trace-diff/',
      repoUrl: 'https://github.com/MAZIYEkd/trace-diff',
    },
    {
      id: 'aegis-flow',
      shortTag: '03 · DAG',
      label: { en: 'aegis-flow', zh: 'aegis-flow', ja: 'aegis-flow' },
      url: 'https://maziyekd.github.io/aegis-flow/',
      repoUrl: 'https://github.com/MAZIYEkd/aegis-flow',
    },
    {
      id: 'prism-rag',
      shortTag: '04 · Retrieval',
      label: { en: 'prism-rag', zh: 'prism-rag', ja: 'prism-rag' },
      url: 'https://maziyekd.github.io/prism-rag/',
      repoUrl: 'https://github.com/MAZIYEkd/prism-rag',
    },
    {
      id: 'sentinel-eval',
      shortTag: '05 · Guardrails',
      label: { en: 'sentinel-eval', zh: 'sentinel-eval', ja: 'sentinel-eval' },
      url: 'https://maziyekd.github.io/sentinel-eval/',
      repoUrl: 'https://github.com/MAZIYEkd/sentinel-eval',
    },
  ] as SuiteNavItem[],

  verifiedTelemetry: [
    {
      id: 'mla-compression',
      value: '56.9×',
      unitBadge: 'DeepSeek-V3 MLA',
      label: {
        en: 'MLA KV shrink vs MHA',
        zh: 'MLA 相对 MHA 显存压缩',
        ja: 'MLAのKV圧縮率（対MHA）',
      },
      detail: {
        en: '70,272 B/tok in BF16 (kv-lab exact analytical math)',
        zh: 'BF16 下 70,272 B/tok（kv-lab 严格解析公式）',
        ja: 'BF16時 70,272 B/tok（kv-labの厳密な解析式）',
      },
      sourceProject: 'kv-lab',
    },
    {
      id: 'trace-formats',
      value: '3 formats',
      unitBadge: 'Local-first',
      label: {
        en: 'OTLP · Chrome · Flat JSON',
        zh: '本地支持 3 种 Trace 格式',
        ja: 'OTLP・Chrome・Flat対応',
      },
      detail: {
        en: 'BigInt nanosecond diffing & DAG critical-path DP in browser',
        zh: 'BigInt 纳秒精度归一化与 DAG 关键路径对比',
        ja: 'BigIntナノ秒精度の正規化とクリティカルパス解析',
      },
      sourceProject: 'trace-diff',
    },
    {
      id: 'dag-speedup',
      value: '2.75x',
      unitBadge: 'simulated faults',
      label: {
        en: 'DAG speedup (offline sim)',
        zh: '异步 DAG 加速比（模拟）',
        ja: 'DAG高速化（模擬障害）',
      },
      detail: {
        en: '91.86ms vs 252.53ms sequential across 300 6-node runs · -68.17% cost',
        zh: '300 次 6 节点模拟 91.86ms vs 串行 252.53ms · 成本 -68.17%',
        ja: '6ノード300回模擬で91.86ms vs 逐次252.53ms · コスト -68.17%',
      },
      sourceProject: 'aegis-flow',
    },
    {
      id: 'hybrid-rag',
      value: '0.952',
      unitBadge: 'offline RRF lab',
      label: {
        en: 'NDCG@5 (curated corpus)',
        zh: '混合检索 NDCG@5（小语料）',
        ja: 'NDCG@5（自作評価セット）',
      },
      detail: {
        en: '0.9800 MRR (+18.63 pts over BM25) · CJK 0.933 vs 0.375',
        zh: 'MRR 0.9800（较 BM25 +18.63）· CJK 0.933 vs 0.375',
        ja: 'MRR 0.9800（BM25比 +18.63pt）· CJK 0.933 vs 0.375',
      },
      sourceProject: 'prism-rag',
    },
  ] as TelemetryMetricCard[],

  featuredTools: [
    {
      id: 'kv-lab',
      name: 'kv-lab',
      studioUrl: 'https://maziyekd.github.io/kv-lab/',
      repoUrl: 'https://github.com/MAZIYEkd/kv-lab',
      badge: 'stdlib Python · React',
      methodologyTag: {
        en: 'exact analytical math',
        zh: '严格解析计算',
        ja: '厳密な解析計算',
      },
      category: {
        en: 'Analytical LLM Inference Physics & KV-Cache Sizing',
        zh: '大模型推理显存物理、Roofline 建模与 PagedAttention 模拟',
        ja: 'LLM推論の物理モデル・KVキャッシュ設計・Roofline解析',
      },
      summary: {
        en: 'Computes exact KV-cache memory across MHA, MQA, GQA, and DeepSeek-V3 MLA, plots dense Tensor Core rooflines, and steps through a deterministic PagedAttention block allocator — zero fake benchmarks.',
        zh: '直接从公开模型结构与 GPU 手册 Dense Tensor Core 峰值出发，精确计算 MHA/MQA/GQA/MLA 的 KV 缓存显存、Roofline 屋顶线拐点以及确定性 PagedAttention 块分配过程，不包含任何编造的压测数字。',
        ja: '公開モデル設定とGPUデータシートのDense Tensor Core上限のみを用い、MHA/MQA/GQA/MLAのKVメモリ、Roofline、決定論的PagedAttentionブロック割り当てを計算。擬似ベンチマークは一切含みません。',
      },
      headlineMetrics: [
        {
          value: '56.9×',
          label: {
            en: 'MLA vs naive MHA (70,272 B/tok BF16)',
            zh: 'MLA 压缩比（BF16 下 70,272 B/tok）',
            ja: 'MLA圧縮率（BF16時 70,272 B/tok）',
          },
        },
        {
          value: '160.0 KiB',
          label: {
            en: 'Llama 3.1 70B FP8 KV/token (8.0×)',
            zh: 'Llama 3.1 70B FP8 每 token 显存',
            ja: 'Llama 3.1 70B FP8 KV/tok（8.0×）',
          },
        },
        {
          value: '0 deps',
          label: {
            en: 'Python core runtime dependencies',
            zh: 'Python 核心运行时依赖',
            ja: 'Pythonコア依存ライブラリ数',
          },
        },
      ],
      verifiedBullets: {
        en: [
          'Exact per-token KV-cache equations for MHA, GQA, MQA, and DeepSeek-V3 MLA (kv_lora_rank 512 + qk_rope_head_dim 64 = 70,272 B/tok in BF16, 56.9× smaller than naive MHA).',
          'Dense-only roofline model (no 2:4 sparsity peaks) separating memory-bound decode from compute-bound prefill, with INT4 FP16 group-scale accounting (0.515625 B/param at g=128).',
          'Zero-dependency Python CLI (calc, compare, paged) paired with an interactive browser lab for live VRAM breakdown, roofline plotting, and PagedAttention block tracing.',
        ],
        zh: [
          '精确建模 MHA / GQA / MQA 与 DeepSeek-V3 MLA（512+64 潜空间在 BF16 下每 token 占 70,272 B，相对朴素 MHA 压缩 56.9×）。',
          '仅采用 Dense Tensor Core 峰值（剔除 2:4 稀疏宣传值），严格计入 INT4 分组缩放因子（g=128 时 0.515625 B/param）。',
          '零运行时依赖的 Python CLI（calc / compare / paged）搭配浏览器交互式 Roofline 与 PagedAttention 分配器可视化。',
        ],
        ja: [
          'MHA/GQA/MQAおよびDeepSeek-V3 MLA（512+64要素、BF16で70,272 B/tok、MHA比56.9×圧縮）の厳密なKV計算式を実装。',
          '2:4スパース性を除いたDenseピーク値のみを使用し、INT4グループスケール（g=128で0.515625 B/param）も厳密に計上。',
          '依存ゼロのPython CLI（calc / compare / paged）と、VRAM内訳・Roofline・PagedAttentionを触れるWebラボを同梱。',
        ],
      },
      limitationsNote: {
        en: 'Omits NCCL all-reduce latency, kernel launch overhead, and speculative decoding.',
        zh: '未建模 NCCL 集合通信、内核启动延迟与投机解码。',
        ja: 'NCCL通信・カーネル起動遅延・投機的デコードはモデル対象外。',
      },
      techStack: ['Python stdlib', 'Roofline Model', 'MLA / GQA', 'PagedAttention', 'React 18', 'TypeScript'],
    },
    {
      id: 'trace-diff',
      name: 'trace-diff',
      studioUrl: 'https://maziyekd.github.io/trace-diff/',
      repoUrl: 'https://github.com/MAZIYEkd/trace-diff',
      badge: 'local-first · zero upload',
      methodologyTag: {
        en: 'drag-and-drop JSON',
        zh: '纯本地 JSON 分析',
        ja: 'ローカルJSON解析',
      },
      category: {
        en: 'Local-First Flamegraph & Critical-Path Diff Analyzer',
        zh: '本地优先的 OTel / Chrome Trace 火焰图与关键路径差分分析器',
        ja: 'ローカル完結フレイムグラフ＆クリティカルパス差分解析',
      },
      summary: {
        en: 'Drop any two OpenTelemetry OTLP, Chrome Trace Event, or flat span JSON files straight into your browser to compute exact merged-interval self-time, walk the backward DAG critical path, and see which regression actually mattered.',
        zh: '把任意两份 OpenTelemetry OTLP、Chrome Trace 或扁平 Span JSON 直接拖进浏览器（数据不上传），精确计算区间合并后的独占耗时、回溯 DAG 关键路径，区分真正拖慢墙钟时间的回退与被并行分支掩盖的噪声。',
        ja: 'OpenTelemetry OTLP、Chrome Trace、Flat JSONの2ファイルをブラウザにドロップするだけ（外部送信なし）。区間マージによる正確なSelf-timeと、DAG上のクリティカルパス差分を即座に特定します。',
      },
      headlineMetrics: [
        {
          value: '3 formats',
          label: {
            en: 'OTLP JSON · Chrome Trace · Flat spans',
            zh: '自动识别 3 种常见 Trace 格式',
            ja: 'OTLP・Chrome・Flatを自動判別',
          },
        },
        {
          value: 'BigInt ns',
          label: {
            en: 'Zero float precision loss on epoch ns',
            zh: '19 位纳秒时间戳零精度丢失',
            ja: '19桁エポックナノ秒の誤差ゼロ',
          },
        },
        {
          value: 'PR CI gate',
          label: {
            en: 'Markdown diff + --fail-on-regression-pct',
            zh: '支持 Markdown 报告与回归阈值拦截',
            ja: 'Markdown出力＋CI回帰ゲート対応',
          },
        },
      ],
      verifiedBullets: {
        en: [
          'Parses OTel OTLP JSON using integer/BigInt nanosecond subtraction before converting to float ms, Chrome Trace X and B/E pairs, and flat span arrays with auto-detection.',
          'Computes merged child-interval self-time so overlapping parallel spans are never double-subtracted, and walks the backward critical path across parent-child and explicit depends_on edges.',
          'Ships three real before/after sample pairs (e.g., batched Postgres checkout N+1: 624.0ms → 212.0ms, -66.0%; CI ESLint regression: 14.20s → 20.16s, +42.0%) plus a zero-dependency Python CLI for CI PR comments.',
        ],
        zh: [
          'OTLP 时间戳在转为浮点毫秒前先用整数 / BigInt 执行纳秒减法，同时支持 Chrome Trace X 及 B/E 成对事件和扁平数组自动识别。',
          '通过子区间合并计算 Self-time（避免并行重叠 span 被重复扣减），并沿着父子边与显式 depends_on 边回溯关键路径。',
          '内置三组对比样例（Postgres N+1 批处理 624.0ms → 212.0ms、CI 回归 14.20s → 20.16s），并提供零依赖 Python CLI 用于 CI PR 评论与阈值拦截。',
        ],
        ja: [
          'OTLPナノ秒時刻を整数/BigIntで減算してからms変換し精度劣化を防止。Chrome Trace (X, B/E) とFlat JSONを自動判定。',
          '子スパン区間マージで並列重複の二重減算を防ぎ、親子関係および明示的depends_onエッジから後方クリティカルパスを算出。',
          '3組のサンプル比較（N+1バッチ化 624.0ms → 212.0ms、CI回帰 14.20s → 20.16s）と、PRコメント用Markdown出力・閾値終了コード対応のCLIを収録。',
        ],
      },
      limitationsNote: {
        en: 'Single baseline-vs-candidate diffs do not replace multi-run p95/p99 load tests; clock skew clamps to 0ms.',
        zh: '单对 Trace 对比不能替代多次压测 p95/p99；时钟偏差会钳制为 0ms 并给出警告。',
        ja: '単一ペア差分は複数回負荷試験の代替にはなりません。クロックずれは0msへクランプし警告表示します。',
      },
      techStack: ['Python stdlib', 'TypeScript', 'BigInt ns', 'OTLP / Chrome Trace', 'Critical-Path DP', 'React 18'],
    },
  ] as FeaturedToolProject[],

  flagshipProjects: [
    {
      id: 'aegis-flow',
      name: 'aegis-flow',
      codeName: 'LAB-01 · ASYNC DAG',
      studioUrl: 'https://maziyekd.github.io/aegis-flow/',
      repoUrl: 'https://github.com/MAZIYEkd/aegis-flow',
      testBadge: '25/25 pytest',
      methodologyTag: {
        en: 'simulated faults',
        zh: '模拟故障注入',
        ja: '模擬障害注入',
      },
      category: {
        en: 'Async Multi-Agent DAG Executor & Circuit Breaker',
        zh: '异步多智能体 DAG 编排与三态熔断实验',
        ja: '非同期DAGオーケストレーション＆3状態ブレーカー',
      },
      tagline: {
        en: 'Kahn topological level-sets, shared 3-state circuit breaker, and complexity-based tier routing.',
        zh: 'Kahn 拓扑分层并发、全局共享三态熔断器与复杂度分级路由。',
        ja: 'Kahnの階層並列実行、共有3状態サーキットブレーカー、複雑度別モデルルーティング。',
      },
      summary: {
        en: 'Explores how Kahn level-set concurrency, a shared CLOSED/OPEN/HALF_OPEN circuit breaker, and tier routing behave under simulated HTTP-429 rate-limit faults.',
        zh: '用本地确定性模拟执行器验证：在 15% HTTP-429 限流故障注入下，Kahn 拓扑并发、共享三态熔断与复杂度路由如何影响耗时、完结率与模拟成本。',
        ja: '模擬HTTP-429障害注入下で、Kahn階層並列・3状態サーキットブレーカー・複雑度ルーターが遅延・完遂率・試算コストに与える影響を検証した実験リポジトリ。',
      },
      headlineMetrics: [
        {
          value: '2.75x',
          label: {
            en: 'p50 speedup (91.86 vs 252.53ms)',
            zh: 'p50 加速（91.86 vs 252.53ms）',
            ja: 'p50 高速化（91.86 vs 252.53ms）',
          },
        },
        {
          value: '100.0%',
          label: {
            en: 'done @ 15% 429s (vs 46.67%)',
            zh: '15% 限流完结率（基线 46.67%）',
            ja: '15%障害完遂率（対 46.67%）',
          },
        },
        {
          value: '-68.17%',
          label: {
            en: 'cost ($0.0089 vs $0.0279)',
            zh: '模拟成本（$0.0089 vs $0.0279）',
            ja: '試算コスト（$0.0089 vs $0.0279）',
          },
        },
      ],
      verifiedBullets: {
        en: [
          '2.75x p50 speedup (91.86ms vs 252.53ms sequential) across 300 6-node DAG runs on a deterministic offline simulator.',
          '100.0% vs 46.67% completion under 15% simulated HTTP-429 fault injection via a shared 3-state circuit breaker.',
          '-68.17% modeled USD token cost ($0.0089 vs $0.0279) with complexity-based routing · 25/25 pytest passing.',
        ],
        zh: [
          '在 300 次 6 节点离线模拟基准中实现 2.75x p50 提速（91.86ms 对比串行 252.53ms）。',
          '在 15% 模拟 HTTP-429 故障注入下，三态熔断器维持 100.0% 完结率（无熔断基线 46.67%）。',
          '复杂度路由将模拟均摊成本从 $0.0279 降至 $0.0089（-68.17%）· 25/25 pytest 通过。',
        ],
        ja: [
          '決定論的オフライン模擬実行器で6ノード300回計測し、p50 2.75倍高速化（91.86ms vs 逐次252.53ms）。',
          '15%模擬HTTP-429注入下で3状態ブレーカーが完遂率100.0%（ベースライン46.67%）を維持。',
          '複雑度ルーターにより試算平均コストを$0.0279から$0.0089へ68.17%削減・25/25 pytest合格。',
        ],
      },
      techStack: ['Python 3.11', 'asyncio', 'FastAPI', 'Pydantic v2', 'React 18', 'TypeScript'],
    },
    {
      id: 'prism-rag',
      name: 'prism-rag',
      codeName: 'LAB-02 · HYBRID RRF',
      studioUrl: 'https://maziyekd.github.io/prism-rag/',
      repoUrl: 'https://github.com/MAZIYEkd/prism-rag',
      testBadge: '25/25 pytest',
      methodologyTag: {
        en: 'offline RRF lab',
        zh: '离线小语料实验',
        ja: 'オフラインRRF検証',
      },
      category: {
        en: 'Multilingual Hybrid Retrieval & Claim Entailment Lab',
        zh: '多语言混合检索 RRF 与命题蕴含核查实验',
        ja: '多言語ハイブリッド検索RRF＆クレーム含意検証ラボ',
      },
      tagline: {
        en: 'Rank-invariant Reciprocal Rank Fusion (k=60), CJK character bigrams, and sentence-level claim checks.',
        zh: '倒数排序融合 (RRF k=60)、CJK 字符二元组与句级证据核查。',
        ja: 'RRF融合 (k=60)、CJK文字バイグラム索引、文単位のクレーム含意確認。',
      },
      summary: {
        en: 'Tests why rank fusion avoids BM25/cosine scale drift across EN/ZH/JA text on a small curated evaluation corpus, paired with an atomic claim grounding verifier.',
        zh: '在自建多语言小语料评测集上对比 BM25、稠密向量与 RRF (k=60) 融合效果，重点观察中日文字符二元组分词以及句级断言核查的行为。',
        ja: '自作の小規模多言語評価セットでBM25・密ベクトル・RRF (k=60) を比較し、CJKバイグラム索引と文単位の根拠照合の効果を調べたオフライン実験。',
      },
      headlineMetrics: [
        {
          value: '0.9518',
          label: {
            en: 'NDCG@5 (0.9800 MRR, +18.63 vs BM25)',
            zh: 'NDCG@5（0.9800 MRR，较 BM25 +18.63）',
            ja: 'NDCG@5（MRR 0.9800、BM25比+18.63pt）',
          },
        },
        {
          value: '0.933',
          label: {
            en: 'CJK NDCG@5 (vs 0.375 BM25)',
            zh: 'CJK NDCG@5（基线 0.375）',
            ja: 'CJK NDCG@5（空白BM25 0.375）',
          },
        },
        {
          value: '1.00 F1',
          label: {
            en: 'claim check (0.9918 faith.)',
            zh: '幻觉检测 F1（忠实度 0.9918）',
            ja: '幻覚検出F1（忠実度 0.9918）',
          },
        },
      ],
      verifiedBullets: {
        en: [
          '0.9518 NDCG@5 & 0.9800 MRR (+18.63 NDCG@5 pts over sparse BM25) on the repo curated multilingual corpus.',
          'CJK overlapping bigram tokenization lifts ZH/JA NDCG@5 from 0.375 (whitespace BM25) to 0.933 without external morphological dictionaries.',
          '1.00 hallucination detection F1 (0.9918 mean faithfulness) on the bundled claim-entailment test set · 25/25 pytest passing.',
        ],
        zh: [
          '在仓库自带的多语言评测集上达到 0.9518 NDCG@5 与 0.9800 MRR（较稀疏 BM25 提升 +18.63 点）。',
          'CJK 重叠二元组分词无需外部词典，将中日文查询 NDCG@5 从空白分词 BM25 的 0.375 提升至 0.933。',
          '在配套原子命题测试集上达到 1.00 幻觉检测 F1（平均忠实度 0.9918）· 25/25 pytest 通过。',
        ],
        ja: [
          '収録の多言語評価セットでNDCG@5 0.9518・MRR 0.9800（Sparse BM25比 +18.63pt）。',
          '外部辞書に頼らずCJKバイグラムで日本語・中国語NDCG@5を0.375から0.933へ改善。',
          '同梱クレーム検証テストセットで幻覚検出F1 1.00（平均忠実度0.9918）・25/25 pytest合格。',
        ],
      },
      techStack: ['Python 3.11', 'BM25 + CJK Bigram', 'RRF (k=60)', 'Claim Entailment', 'React 18', 'TypeScript'],
    },
    {
      id: 'sentinel-eval',
      name: 'sentinel-eval',
      codeName: 'LAB-03 · GUARDRAILS',
      studioUrl: 'https://maziyekd.github.io/sentinel-eval/',
      repoUrl: 'https://github.com/MAZIYEkd/sentinel-eval',
      testBadge: '1,200 payloads',
      methodologyTag: {
        en: 'rule-based guard',
        zh: '规则驱动护栏',
        ja: 'ルールベース検査',
      },
      category: {
        en: 'Deterministic Guardrail Cascade & Reversible PII Vault',
        zh: '低延迟规则级联护栏与可逆 Luhn PII 脱敏保险箱',
        ja: '低遅延ルールベース検査＆可逆Luhn PIIボールト',
      },
      tagline: {
        en: 'Rule-based 3-stage checks, Luhn-verified PII tokenization, and CIDR/IPv6-mapped SSRF blocking.',
        zh: '三级规则检查级联、Luhn 校验可逆 PII 令牌化与内网 SSRF 地址过滤。',
        ja: '3段階ルール検査、Luhn検証付き可逆PIIトークン化、IPv4/IPv6 SSRF遮断。',
      },
      summary: {
        en: 'A lightweight inline filter for common prompt-injection patterns, accidental card-number leaks, and cloud-metadata SSRF URLs — evaluated on 1,200 template-generated payloads.',
        zh: '面向常见提示词注入、信用卡号泄漏与云元数据 SSRF URL 的轻量级内联过滤器，基于 1,200 条模板生成的攻击与良性代码样本测试。',
        ja: '定型的なプロンプト注入・カード番号漏洩・クラウドメタデータSSRFに対する軽量インラインフィルタ。テンプレート生成1,200件で計測。',
      },
      headlineMetrics: [
        {
          value: '0.856 ms',
          label: {
            en: 'p99 latency (0.252ms p50, 3,107/s)',
            zh: 'p99 延迟（p50 0.252ms，3,107/s）',
            ja: 'p99（p50 0.252ms・3,107/s）',
          },
        },
        {
          value: '100% / 0%',
          label: {
            en: 'TPR / FPR (1,200 template payloads)',
            zh: 'TPR / FPR（1,200 模板样本）',
            ja: 'TPR / FPR（テンプレート1,200件）',
          },
        },
        {
          value: '100%',
          label: {
            en: 'Luhn vault round-trip fidelity',
            zh: 'Luhn 保险箱往返还原度',
            ja: 'Luhnボールト往復復元率',
          },
        },
      ],
      verifiedBullets: {
        en: [
          '0.856 ms p99 (0.252 ms p50) deterministic scan latency at 3,107 scans/sec without calling an external judge model.',
          '100% TPR / 0.0% FPR across 1,200 template-generated OWASP LLM Top-10 and benign developer code payloads (not a substitute for red-teaming adaptive adversaries).',
          'Modulo-10 Luhn PII vault round-trips session tokens losslessly and blocks private/loopback/IPv6-mapped 169.254.169.254 SSRF targets.',
        ],
        zh: [
          '不调用外部裁判模型，实现 0.856 ms p99（0.252 ms p50）扫描延迟，吞吐约 3,107 次/秒。',
          '在 1,200 条模板生成的 OWASP 攻击与良性代码样本上取得 100% TPR / 0.0% FPR（对自适应对抗攻击仍需红队评估）。',
          '模 10 Luhn PII 保险箱支持无损往返还原，并拦截内网、环回与 IPv6 映射云元数据 SSRF 目标。',
        ],
        ja: [
          '外部Judge LLMを呼ばず p99 0.856ms（p50 0.252ms）、3,107 scans/secで動作。',
          'テンプレート生成1,200件（OWASP注入＋正常コード）で100% TPR / 0.0% FPR（適応的攻撃には別途レッドチームが必要）。',
          'Luhn検証付きPIIボールトで往復無欠損復元し、私設IP・ループバック・IPv6マップド169.254.169.254を遮断。',
        ],
      },
      techStack: ['Python 3.11', 'Luhn HMAC Vault', 'SSRF CIDR Guard', 'FastAPI', 'React 18', 'TypeScript'],
    },
  ] as FlagshipProject[],

  additionalPrototypes: [
    {
      id: 'tokyogas-workshop-f',
      name: 'tokyogas_workshop_F',
      repoUrl: 'https://github.com/MAZIYEkd/tokyogas_workshop_F',
      badge: {
        en: 'Tokyo Gas WS',
        zh: '东京燃气 WS',
        ja: '東京ガス WS',
      },
      methodologyTag: {
        en: 'team sprint',
        zh: '团队冲刺原型',
        ja: 'チーム開発WS',
      },
      title: {
        en: 'Tokyo Gas Winter Workshop — Team F Prototype',
        zh: '东京燃气冬季工作坊 — Team F 原型',
        ja: '東京ガス冬季ワークショップ — Team F プロトタイプ',
      },
      description: {
        en: 'Short-sprint collaborative web prototype built with Team F during the Tokyo Gas Winter Workshop, turning domain workflow constraints into a working demo.',
        zh: '在东京燃气冬季工作坊中与 Team F 成员协作完成的全栈演示原型，将具体业务流程约束快速落成可操作界面。',
        ja: '東京ガス冬季ワークショップにてTeam Fで短期間に実装したWebプロトタイプ。現場フローの制約を動くデモへとまとめました。',
      },
      highlights: {
        en: [
          'Scoped workflow, data model, and interactive UI under tight workshop sprint deadlines with mentor feedback.',
          'Collaborated and presented in Japanese across a multi-member student team.',
        ],
        zh: [
          '在导师评审与时间限制下完成业务建模、数据结构设计与端到端演示界面。',
          '与团队成员全日文协作完成开发与最终展示。',
        ],
        ja: [
          'メンターからのフィードバックを受けながら要件整理・データ設計・デモ実装を完遂。',
          'チームメンバーと日本語で協業し最終発表まで担当。',
        ],
      },
      techStack: ['Team Sprint', 'Full-Stack Web', 'Rapid Prototyping'],
    },
  ] as PrototypeProject[],

  skillMatrix: [
    {
      id: 'inference-perf',
      category: {
        en: 'Inference & Profiling',
        zh: '推理性能与追踪分析',
        ja: '推論解析・プロファイリング',
      },
      items: [
        'KV-Cache Sizing (MHA/GQA/MLA)',
        'Roofline Modeling',
        'PagedAttention Simulation',
        'OTel OTLP / Chrome Trace',
        'Critical-Path DAG DP',
      ],
      note: {
        en: 'First-principles memory/bandwidth math and local-first trace diffing.',
        zh: '第一性原理显存/带宽建模与本地优先 Trace 差分。',
        ja: 'メモリ・帯域の第一原理計算とローカル完結トレース差分。',
      },
    },
    {
      id: 'ai-systems',
      category: {
        en: 'LLM Systems & Retrieval',
        zh: '大模型系统与检索',
        ja: 'LLM基盤・ハイブリッド検索',
      },
      items: [
        'Async DAG Orchestration',
        '3-State Circuit Breakers',
        'Reciprocal Rank Fusion (RRF)',
        'CJK Bigram BM25',
        'Rule-Based Guardrails',
        'Reversible Luhn PII Vaults',
      ],
      note: {
        en: 'Deterministic failure testing, multilingual indexing, and clear trade-offs.',
        zh: '确定性容错测试、多语言索引与透明的局限说明。',
        ja: '決定論的障害テスト、多言語索引、トレードオフの明文化。',
      },
    },
    {
      id: 'backend-infra',
      category: {
        en: 'Backend & Tooling',
        zh: '后端与工程工具',
        ja: 'バックエンド・開発基盤',
      },
      items: [
        'Python 3.10+ (stdlib / asyncio)',
        'FastAPI & Pydantic v2',
        'pytest',
        'GitHub Actions CI',
        'Docker & Linux',
      ],
      note: {
        en: 'Minimal dependencies, typed schemas, and reproducible CLI scripts.',
        zh: '克制依赖、严格类型契约与可复现命令行工具。',
        ja: '最小依存・型安全スキーマ・再現可能なCLI。',
      },
    },
    {
      id: 'frontend-ux',
      category: {
        en: 'Frontend & Interactive UI',
        zh: '前端与交互可视化',
        ja: 'フロントエンド・可視化',
      },
      items: [
        'TypeScript 5',
        'React 18 & Vite',
        'SVG Flamegraphs & Plots',
        'Keyboard UX (⌘K)',
        'EN / 中文 / 日本語 i18n',
      ],
      note: {
        en: 'Zero-backend static web labs hosted cleanly on GitHub Pages.',
        zh: '部署于 GitHub Pages 的零后端静态交互实验台。',
        ja: 'GitHub Pagesで公開するバックエンド不要の対話型Webツール。',
      },
    },
  ] as SkillGroup[],

  spokenLanguages: [
    {
      code: 'EN',
      label: { en: 'English', zh: '英语', ja: '英語' },
      level: {
        en: 'Technical reading, writing & code reviews',
        zh: '技术论文阅读、文档与代码评审',
        ja: '技術文書執筆・論文読解・コードレビュー',
      },
    },
    {
      code: '中文',
      label: { en: 'Chinese (Mandarin)', zh: '中文 (普通话)', ja: '中国語' },
      level: {
        en: 'Native',
        zh: '母语',
        ja: 'ネイティブ',
      },
    },
    {
      code: '日本語',
      label: { en: 'Japanese', zh: '日语', ja: '日本語' },
      level: {
        en: 'Graduate study & team workshop collaboration in Japan',
        zh: '日本大学院学习与团队工作坊协作',
        ja: '大学院での研究・企業ワークショップ開発',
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
          'Built kv-lab (exact Transformer KV-cache/roofline math & PagedAttention simulator) and trace-diff (local-first OTel/Chrome trace flamegraph & critical-path diff analyzer).',
          'Maintained three offline LLM systems labs (aegis-flow, prism-rag, sentinel-eval) with pytest suites and interactive browser demos documenting limitations honestly.',
        ],
        zh: [
          '独立开发 kv-lab（Transformer KV 缓存、Roofline 与 PagedAttention 解析工具）和 trace-diff（纯本地 OTel/Chrome Trace 关键路径对比分析器）。',
          '维护三个覆盖异步 DAG 容错、多语言 RRF 检索与规则护栏的实验仓库（aegis-flow、prism-rag、sentinel-eval），配套 pytest 与交互演示并如实标注局限。',
        ],
        ja: [
          'kv-lab（TransformerのKV/Roofline解析とPagedAttention模擬）およびtrace-diff（ブラウザ完結OTel/Chromeトレース差分解析）を開発・公開。',
          'aegis-flow・prism-rag・sentinel-evalの3実験リポジトリをpytestテスト・Webデモ・制約事項の明記付きで整備。',
        ],
      },
    },
    {
      period: 'Winter Workshop',
      org: {
        en: 'Tokyo Gas Co., Ltd. — Winter Workshop (Team F)',
        zh: '东京燃气 (Tokyo Gas) — 冬季工作坊 (Team F)',
        ja: '東京ガス株式会社 — 冬季ワークショップ (Team F)',
      },
      role: {
        en: 'Team F Member (tokyogas_workshop_F)',
        zh: 'Team F 成员 (tokyogas_workshop_F)',
        ja: 'Team F メンバー (tokyogas_workshop_F)',
      },
      location: {
        en: 'Tokyo, Japan',
        zh: '日本 东京',
        ja: '東京都',
      },
      bullets: {
        en: [
          'Collaborated in Team F to scope, implement, and present a rapid web prototype during the winter workshop (github.com/MAZIYEkd/tokyogas_workshop_F).',
        ],
        zh: [
          '作为 Team F 成员参与需求整理、全栈原型实现与最终展示 (github.com/MAZIYEkd/tokyogas_workshop_F)。',
        ],
        ja: [
          'Team Fメンバーとして要件整理・プロトタイプ実装・最終発表を担当 (github.com/MAZIYEkd/tokyogas_workshop_F)。',
        ],
      },
    },
  ],
} as const;
