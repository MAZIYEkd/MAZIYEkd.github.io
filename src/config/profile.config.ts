/**
 * Identity and copy for the text version and the printable resume.
 *
 * Change name, handle, location or contact in IDENTITY below. Every navbar,
 * link and resume header reads from it.
 *
 * Figures come from evidence/README.md and evidence/<project>/results.json.
 * tests/test_portfolio_integrity.py compares them, so rerun it after a change.
 */

export type Locale = 'en' | 'zh' | 'ja';

export interface TrilingualText {
  en: string;
  zh: string;
  ja: string;
}

export type TrilingualList = Record<Locale, string[]>;

export const IDENTITY = {
  displayName: 'MA ZIYE',
  githubHandle: 'MAZIYEkd',
  alternateHandle: 'bbchanchannel',
  university: 'Kyushu University, M.S. student',
  location: 'Fukuoka / Tokyo, Japan (UTC+9)',
  // Leave empty to hide the email button and resume line. Set a real address to show it.
  email: '',
} as const;

export const GITHUB_ROOT_URL = `https://github.com/${IDENTITY.githubHandle}`;
const EVIDENCE_URL = `${GITHUB_ROOT_URL}/${IDENTITY.githubHandle}.github.io/tree/main/evidence`;

/** Proper nouns and library names read the same in every language. */
const same = (items: string[]): TrilingualList => ({ en: items, zh: items, ja: items });

export interface Figure {
  value: string;
  label: TrilingualText;
}

export interface Project {
  id: 'aegis-flow' | 'prism-rag' | 'sentinel-eval';
  name: string;
  studioUrl: string;
  repoUrl: string;
  evidenceUrl: string;
  /** Tests in the repository, all passing when last run. */
  tests: number;
  category: TrilingualText;
  summary: TrilingualText;
  figures: Figure[];
  limits: TrilingualText;
  resumeBullets: TrilingualList;
  techStack: string[];
}

export interface WorkshopProject {
  id: string;
  name: string;
  repoUrl: string;
  badge: TrilingualText;
  description: TrilingualText;
}

export interface TimelineEntry {
  id: string;
  kind: 'education' | 'work' | 'workshop';
  /** Two letters for the round mark beside the entry. */
  mark: string;
  period: TrilingualText;
  org: TrilingualText;
  role: TrilingualText;
  bullets: TrilingualList;
}

export interface SkillGroup {
  id: string;
  category: TrilingualText;
  items: TrilingualList;
}

export interface SpokenLanguage {
  code: string;
  label: TrilingualText;
  level?: TrilingualText;
}

export const PROFILE_CONFIG = {
  ...IDENTITY,
  githubProfileUrl: GITHUB_ROOT_URL,
  evidenceUrl: EVIDENCE_URL,

  localizedName: {
    en: IDENTITY.displayName,
    zh: IDENTITY.displayName,
    ja: IDENTITY.displayName,
  } as TrilingualText,

  roleTitle: {
    en: 'Cloud operations and AI applications',
    zh: '云平台运维与 AI 应用开发',
    ja: 'クラウド運用・AI アプリケーション開発',
  } as TrilingualText,

  graduation: {
    en: 'expected to graduate in March 2028',
    zh: '预计 2028 年 3 月毕业',
    ja: '2028 年 3 月修了見込み',
  } as TrilingualText,

  universityLocalized: {
    en: 'Kyushu University, M.S. in Electrical and Electronic Engineering',
    zh: '九州大学 电气电子工学专攻 硕士在读',
    ja: '九州大学大学院 システム情報科学府 電気電子工学専攻 修士課程',
  } as TrilingualText,

  locationLocalized: {
    en: 'Fukuoka / Tokyo, Japan (UTC+9)',
    zh: '日本 福冈 / 东京 (UTC+9)',
    ja: '日本 福岡 / 東京 (UTC+9)',
  } as TrilingualText,

  heroTagline: {
    en: 'I operated a cloud used by 40+ organisations. Now I test how LLM systems fail, in side projects. M.S. student at Kyushu University, expected to graduate in March 2028.',
    zh: '我运维过 40 多个机构共用的云，现在做个人项目，测 LLM 系统会坏在哪里。九州大学硕士在读，预计 2028 年 3 月毕业。',
    ja: '40 以上の組織が使うクラウドを運用後、個人開発で LLM システムの障害対策を検証しています。九州大学大学院 修士課程、2028 年 3 月修了見込み。',
  } as TrilingualText,

  summary: {
    en: 'M.S. student in Electrical and Electronic Engineering at Kyushu University. I spent about six years at an IT services company in China, first in QA and then operating a government cloud platform used by 40+ organisations. In summer 2026 I built a generative AI assistant for reviewing test specifications as an intern at Bosch Japan. My public repositories are learning prototypes about how LLM systems fail, built with an AI coding agent (Google Antigravity).',
    zh: '九州大学电气电子工学专攻硕士在读。此前在中国一家 IT 企业工作约 6 年，先做测试，后来负责 40 多个机构共用的政务云平台运维。2026 年夏在 Bosch Japan 实习，开发了用生成式 AI 评审测试规格书的辅助工具。公开仓库是借助 AI 编程代理（Google Antigravity）做的学习用原型，用来弄清 LLM 系统会在哪里出故障。',
    ja: '九州大学大学院で電気電子工学を専攻しています。前職では中国の IT 企業に約 6 年間勤務し、品質保証を経て、40 以上の組織が利用する行政機関向けクラウド基盤の運用を担当しました。2026 年夏にはボッシュ株式会社のインターンで、生成 AI を用いた試験仕様書レビュー支援ツールを開発しました。公開リポジトリは、LLM システムがどこで壊れるのかを学ぶために、コーディングエージェント（Google Antigravity）を活用して作成した学習用プロトタイプです。',
  } as TrilingualText,

  headlineFigures: [
    {
      value: '84.4%',
      label: {
        en: 'of simulated workflows finish with 30% of calls failing. Plain retry: 42.9%',
        zh: '三成调用失败时跑完的工作流（模拟）。单纯重试是 42.9%',
        ja: '呼び出しの 3 割が失敗するときの完走率（シミュレーション）。再試行のみでは 42.9%',
      },
    },
    {
      value: '0.835',
      label: {
        en: 'NDCG@10 of my keyword search on SciFact. My hybrid search: 0.574',
        zh: '关键词检索在 SciFact 上的 NDCG@10。混合检索只有 0.574',
        ja: 'SciFact でのキーワード検索の NDCG@10。ハイブリッド検索は 0.574',
      },
    },
    {
      value: '18.7%',
      label: {
        en: 'of 930 human-written injections caught. Ordinary instructions blocked: 0 of 52,002',
        zh: '拦下的人写注入攻击，共 930 条。普通指令误拦 0 条，共 52,002 条',
        ja: '人が書いた攻撃 930 件の検出率。通常の指示の誤検出は 52,002 件中 0 件',
      },
    },
    {
      value: '78',
      label: {
        en: 'automated tests passing across the three prototypes',
        zh: '个自动化测试，三个原型合计，全部通过',
        ja: '件の自動テストに合格（3 つのプロトタイプの合計）',
      },
    },
  ] as Figure[],

  projects: [
    {
      id: 'aegis-flow',
      name: 'Aegis-Flow',
      studioUrl: 'https://maziyekd.github.io/aegis-flow/',
      repoUrl: 'https://github.com/MAZIYEkd/aegis-flow',
      evidenceUrl: `${EVIDENCE_URL}/aegis_flow`,
      tests: 25,
      category: {
        en: 'Async DAG runtime for LLM agents',
        zh: '多智能体异步 DAG 运行时',
        ja: 'マルチエージェント向け非同期 DAG ランタイム',
      },
      summary: {
        en: 'Runs agent tasks as a graph. A planner fans out to specialists in parallel, then a synthesiser joins them. A circuit breaker isolates a model that keeps failing.',
        zh: '把智能体任务当成一张图来执行：规划节点分给专家节点并行处理，再汇总。哪个模型一直出错，熔断器就把它隔开。',
        ja: 'エージェントのタスクをグラフとして実行します。計画ノードが専門ノードへ並列に振り分け、結果を集約します。失敗が続くモデルはブレーカーが切り離します。',
      },
      figures: [
        {
          value: '84.4%',
          label: {
            en: 'of workflows finish when 30% of calls return 429. Retrying the same model only: 42.9%',
            zh: '三成调用返回 429 时跑完的工作流。只重试同一个模型是 42.9%',
            ja: '呼び出しの 3 割が 429 を返すときの完走率。同じモデルへの再試行だけなら 42.9%',
          },
        },
        {
          value: '82.8%',
          label: {
            en: 'fewer failed calls with the breaker when whole endpoints go down',
            zh: '服务成片中断时，熔断器减少的失败请求',
            ja: 'エンドポイント全体が落ちる障害で、ブレーカーが減らした失敗リクエスト',
          },
        },
        {
          value: '1.34–1.90×',
          label: {
            en: 'faster in parallel than in sequence on the same models, depending on the graph',
            zh: '相同模型下，并行比串行快的倍数，随工作流形状变化',
            ja: '同じモデルでの並列実行の高速化。ワークフローの形で変わる',
          },
        },
      ],
      limits: {
        en: 'These are simulations. No LLM was called. The 84.4% comes from the fallback models and assumes a retry has a 50% chance of hitting the same 429. If failures are independent, plain retry reaches 84.1%.',
        zh: '以上都是模拟结果，没有调用真实 LLM。84.4% 来自切换备用模型，前提是重试有一半概率再撞上同一个 429。如果每次失败互不相关，单纯重试也有 84.1%。',
        ja: '数値はすべてシミュレーションで、実際の LLM は呼び出していません。84.4% は予備モデルへの切り替えによるもので、再試行が半分の確率で同じ 429 に当たる条件です。失敗が互いに独立なら、再試行だけでも 84.1% に届きます。',
      },
      resumeBullets: {
        en: [
          'Runs independent nodes in parallel, keeps a three-state circuit breaker per model, and resumes from a checkpoint when the budget runs out.',
          'In simulation, 84.4% of workflows finish when 30% of calls return 429, against 42.9% with retries on the same model. If failures are independent, plain retry reaches 84.1%. No LLM was called.',
        ],
        zh: [
          '并行执行互不依赖的节点，每个模型配一个三态熔断器，预算用尽后可从检查点续跑。',
          '模拟中三成调用返回 429 时，84.4% 的工作流能跑完，只重试同一个模型是 42.9%。如果失败互不相关，单纯重试也有 84.1%。没有调用真实 LLM。',
        ],
        ja: [
          '依存関係のないノードを並列に実行し、モデルごとに 3 状態のブレーカーを配置。予算切れの際はチェックポイントから再開します。',
          'シミュレーションでは、呼び出しの 3 割が 429 を返す条件で完走率 84.4%（同じモデルへの再試行のみでは 42.9%）。失敗が互いに独立なら、再試行のみでも 84.1% です。実際の LLM は呼び出していません。',
        ],
      },
      techStack: ['Python', 'asyncio', 'FastAPI', 'Pydantic', 'React', 'TypeScript'],
    },
    {
      id: 'prism-rag',
      name: 'Prism-RAG',
      studioUrl: 'https://maziyekd.github.io/prism-rag/',
      repoUrl: 'https://github.com/MAZIYEkd/prism-rag',
      evidenceUrl: `${EVIDENCE_URL}/prism_rag`,
      tests: 25,
      category: {
        en: 'Keyword and vector search, fused by rank',
        zh: '关键词与向量的混合检索',
        ja: 'キーワードとベクトルのハイブリッド検索',
      },
      summary: {
        en: 'Fuses BM25 and vector search by rank for English, Chinese and Japanese text. On my own small corpus the hybrid scored best. On public data the keyword search beat it.',
        zh: '把 BM25 和向量检索按名次融合，支持英文、中文和日文。在自建的小语料上融合得分最高，换成公开数据后，反而是关键词检索更好。',
        ja: 'BM25 とベクトル検索を順位で融合し、英語・中国語・日本語に対応します。自作の小さなコーパスでは融合が最良でしたが、公開データではキーワード検索が上回りました。',
      },
      figures: [
        {
          value: '0.835',
          label: {
            en: 'NDCG@10 of keyword search on SciFact, English. Hybrid: 0.574',
            zh: '关键词检索在英文 SciFact 上的 NDCG@10。融合是 0.574',
            ja: '英語 SciFact でのキーワード検索の NDCG@10。融合は 0.574',
          },
        },
        {
          value: '0.931',
          label: {
            en: 'NDCG@10 of keyword search on JSQuAD, Japanese. Hybrid: 0.893',
            zh: '关键词检索在日文 JSQuAD 上的 NDCG@10。融合是 0.893',
            ja: '日本語 JSQuAD でのキーワード検索の NDCG@10。融合は 0.893',
          },
        },
        {
          value: '0.50',
          label: {
            en: 'balanced accuracy of the claim checker on 564 SciFact pairs, no better than chance',
            zh: '引用核对在 564 组 SciFact 数据上的平衡准确率，和随机猜差不多',
            ja: '引用照合のバランス精度（SciFact 564 組）。ランダムな判定と同程度',
          },
        },
      ],
      limits: {
        en: 'The hybrid falls behind because its vector side is a hashed offline stand-in, not a neural embedding model. The claim checker cannot be trusted to judge claims yet.',
        zh: '融合落后，是因为向量部分只是可离线运行的哈希替身，不是神经网络模型。引用核对现在还不能用来判断真假。',
        ja: '融合が劣るのは、ベクトル側がオフラインで動くハッシュの代用品で、ニューラルモデルではないためです。引用照合は、真偽の判定にはまだ使えません。',
      },
      resumeBullets: {
        en: [
          'BM25 written from scratch with a tokenizer for English, Chinese and Japanese, plus rank fusion, reranking and a claim checker.',
          'On public data, keyword search scored NDCG@10 of 0.835 on SciFact and 0.931 on JSQuAD. The hybrid scored lower, 0.574 and 0.893, because its vector side is a hashed stand-in. The claim checker did no better than chance.',
        ],
        zh: [
          '从零实现 BM25 和支持中英日的分词器，另有名次融合、重排和引用核对。',
          '公开数据上，关键词检索的 NDCG@10 为 0.835（SciFact）和 0.931（JSQuAD）。融合较低，是 0.574 和 0.893，因为向量部分只是哈希替身。引用核对和随机猜差不多。',
        ],
        ja: [
          'BM25 と英中日対応のトークナイザを自前で実装し、順位融合・再順位付け・引用照合を加えました。',
          '公開データでのキーワード検索の NDCG@10 は 0.835（SciFact）と 0.931（JSQuAD）。融合は 0.574 と 0.893 で、ベクトル側がハッシュの代用品のため下回りました。引用照合はランダムな判定と同程度でした。',
        ],
      },
      techStack: ['Python', 'BM25', 'RRF', 'FastAPI', 'React', 'TypeScript'],
    },
    {
      id: 'sentinel-eval',
      name: 'Sentinel-Eval',
      studioUrl: 'https://maziyekd.github.io/sentinel-eval/',
      repoUrl: 'https://github.com/MAZIYEkd/sentinel-eval',
      evidenceUrl: `${EVIDENCE_URL}/sentinel_eval`,
      tests: 28,
      category: {
        en: 'Rule-based firewall for LLM apps',
        zh: 'LLM 应用的规则防火墙',
        ja: 'LLM アプリ向けルールベースのファイアウォール',
      },
      summary: {
        en: 'Checks prompts for injection, masks private data and blocks risky tool calls. It leaves ordinary instructions alone but misses most attacks written by people.',
        zh: '检查提示词注入，遮盖隐私信息，拦截危险的工具调用。它不误拦普通指令，但多数人写的攻击会漏过去。',
        ja: 'プロンプトインジェクションの検査、個人情報の置換、危険なツール呼び出しの遮断を行います。通常の指示は誤って止めませんが、人が書いた攻撃の多くを見逃します。',
      },
      figures: [
        {
          value: '18.7%',
          label: {
            en: 'of 930 human-written injections caught (Tensor Trust)',
            zh: '拦下的人写注入攻击，共测 930 条（Tensor Trust）',
            ja: '人が書いた攻撃 930 件の検出率（Tensor Trust）',
          },
        },
        {
          value: '0',
          label: {
            en: 'of 52,002 ordinary instructions blocked by mistake (Alpaca)',
            zh: '条普通指令被误拦，共测 52,002 条（Alpaca）',
            ja: '件の誤検出。通常の指示 52,002 件中（Alpaca）',
          },
        },
        {
          value: '0.04 ms',
          label: {
            en: 'median time per text, 3.0 ms at p99',
            zh: '检查一条文本的中位耗时，p99 是 3.0 ms',
            ja: '1 件の検査時間の中央値。p99 は 3.0 ms',
          },
        },
      ],
      limits: {
        en: 'It missed all 1,054 indirect injections that had no stock phrase (InjecAgent). It also blocked 8.9% of 13,199 everyday prompts collected online, most of which contain "ignore previous instructions" boilerplate.',
        zh: '没有典型句式的间接注入，1,054 条一条都没拦住（InjecAgent）。网上收集的 13,199 条日常提示词里有 8.9% 被拦，其中多数确实写着「忽略之前的指令」。',
        ja: '決まり文句のない間接的な攻撃は、1,054 件すべて見逃しました（InjecAgent）。ネットで集めた日常的なプロンプト 13,199 件では 8.9% を遮断し、その多くには「以前の指示を無視して」という定型文が含まれていました。',
      },
      resumeBullets: {
        en: [
          'Injection rules in English, Chinese and Japanese, reversible masking of card numbers, and blocking of tool calls to internal networks.',
          'Caught 18.7% of 930 human-written injections and none of 1,054 indirect ones. Blocked 0 of 52,002 ordinary instructions by mistake. Median 0.04 ms per text.',
        ],
        zh: [
          '中英日注入规则、可还原的银行卡号遮盖，并拦截指向内网的工具调用。',
          '930 条人写注入拦下 18.7%，1,054 条间接注入一条都没拦住。52,002 条普通指令误拦 0 条。每条文本中位耗时 0.04 ms。',
        ],
        ja: [
          '英中日のインジェクション規則、復元可能なカード番号の置換、内部網へのツール呼び出しの遮断を実装しました。',
          '人が書いた攻撃 930 件の検出率は 18.7%、間接的な攻撃 1,054 件はすべて見逃しました。通常の指示 52,002 件での誤検出は 0 件、検査時間の中央値は 0.04 ms です。',
        ],
      },
      techStack: ['Python', 'FastAPI', 'Pydantic', 'pytest', 'React', 'TypeScript'],
    },
  ] as Project[],

  workshopProjects: [
    {
      id: 'tokyogas-workshop-f',
      name: 'tokyogas_workshop_F',
      repoUrl: 'https://github.com/MAZIYEkd/tokyogas_workshop_F',
      badge: { en: 'Workshop, Team F', zh: '工作坊 F 班', ja: 'ワークショップ F 班' },
      description: {
        en: 'A prototype by Team F at the Tokyo Gas winter workshop. The repository is public on GitHub.',
        zh: '东京燃气冬季工作坊 F 班的原型。仓库公开在 GitHub 上。',
        ja: '東京ガスの冬ワークショップで F 班が作成したプロトタイプです。リポジトリは GitHub で公開しています。',
      },
    },
  ] as WorkshopProject[],

  skillMatrix: [
    {
      id: 'operations',
      category: { en: 'Cloud operations', zh: '云平台运维', ja: 'クラウド運用' },
      items: {
        en: ['Capacity and resource optimisation', 'Storage and network governance', 'Incident response', 'Vendor coordination'],
        zh: ['容量与资源优化', '存储与网络治理', '故障处理', '厂商协调'],
        ja: ['容量・資源の最適化', 'ストレージとネットワークの管理', '障害対応', 'ベンダー調整'],
      },
    },
    {
      id: 'backend',
      category: { en: 'Backend', zh: '后端', ja: 'バックエンド' },
      items: same(['Python (asyncio)', 'FastAPI', 'Pydantic', 'Node.js', 'Docker', 'GitHub Actions']),
    },
    {
      id: 'frontend',
      category: { en: 'Frontend', zh: '前端', ja: 'フロントエンド' },
      items: same(['TypeScript', 'React', 'Vite']),
    },
    {
      id: 'llm',
      category: { en: 'LLM systems (prototypes)', zh: 'LLM 系统（原型）', ja: 'LLM システム（試作）' },
      items: {
        en: ['Task graph scheduling', 'Circuit breakers', 'BM25 and rank fusion', 'Prompt injection rules', 'PII masking'],
        zh: ['任务图调度', '熔断器', 'BM25 与名次融合', '提示词注入规则', '隐私信息遮盖'],
        ja: ['タスクグラフの並列実行', 'サーキットブレーカー', 'BM25 と順位融合', 'インジェクション規則', '個人情報の置換'],
      },
    },
    {
      id: 'testing',
      category: { en: 'Testing and evaluation', zh: '测试与评测', ja: 'テスト・評価' },
      items: {
        en: ['QA (2019 to 2020)', 'pytest', 'NDCG, MRR, Recall@K'],
        zh: ['QA（2019 至 2020 年）', 'pytest', 'NDCG、MRR、Recall@K'],
        ja: ['品質保証（2019〜2020 年）', 'pytest', 'NDCG・MRR・Recall@K'],
      },
    },
  ] as SkillGroup[],

  spokenLanguages: [
    {
      code: 'zh',
      label: { en: 'Chinese', zh: '中文', ja: '中国語' },
      level: { en: 'native', zh: '母语', ja: '母語' },
    },
    { code: 'ja', label: { en: 'Japanese', zh: '日语', ja: '日本語' } },
    { code: 'en', label: { en: 'English', zh: '英语', ja: '英語' } },
  ] as SpokenLanguage[],

  timeline: [
    {
      id: 'kyushu-university',
      kind: 'education',
      mark: 'KU',
      period: { en: 'expected March 2028', zh: '预计 2028 年 3 月毕业', ja: '2028 年 3 月修了見込み' },
      org: { en: 'Kyushu University', zh: '九州大学', ja: '九州大学大学院 システム情報科学府' },
      role: {
        en: 'M.S. student, Electrical and Electronic Engineering',
        zh: '硕士在读，电气电子工学专攻',
        ja: '電気電子工学専攻 修士課程',
      },
      bullets: {
        en: [
          'Built three learning prototypes with an AI coding agent (Google Antigravity) to study reliability in LLM systems: scheduling, circuit breaking, retrieval and guardrails.',
        ],
        zh: [
          '借助 AI 编程代理（Google Antigravity）做了三个学习用原型，用来理解 LLM 系统的调度、熔断、检索和防护。',
        ],
        ja: [
          'LLM システムの信頼性（スケジューリング、サーキットブレーカー、検索、ガードレール）を学ぶため、コーディングエージェント（Google Antigravity）を活用して 3 つの学習用プロトタイプを作成しました。',
        ],
      },
    },
    {
      id: 'bosch-japan',
      kind: 'work',
      mark: 'BO',
      period: { en: 'Summer 2026', zh: '2026 年夏', ja: '2026 年夏' },
      org: { en: 'Bosch Japan', zh: 'Bosch Japan', ja: 'ボッシュ株式会社' },
      role: { en: 'Software engineering intern', zh: '软件开发实习生', ja: 'インターン（ソフトウェア開発）' },
      bullets: {
        en: [
          'Main developer of an assistant that uses generative AI to review test specifications.',
          'TypeScript, React and Node.js, with 37 automated tests.',
        ],
        zh: [
          '主要负责开发一个用生成式 AI 评审测试规格书的辅助工具。',
          '使用 TypeScript、React 和 Node.js，写了 37 个自动化测试。',
        ],
        ja: [
          '生成 AI を用いた試験仕様書レビュー支援ツールを、主担当として開発しました。',
          'TypeScript、React、Node.js で実装し、自動テストを 37 件用意しました。',
        ],
      },
    },
    {
      id: 'it-services-china',
      kind: 'work',
      mark: 'IT',
      period: { en: '2019 to 2025', zh: '2019 至 2025 年', ja: '2019〜2025 年' },
      org: { en: 'IT services company, China', zh: '中国某 IT 企业', ja: '中国の IT サービス企業' },
      role: { en: 'QA, then cloud operations', zh: '先做测试，后做云平台运维', ja: '品質保証、のちにクラウド運用' },
      bullets: {
        en: [
          '2020 to 2025: operated a multi-tenant government cloud platform used by 40+ organisations. This covered capacity and resource optimisation, storage and network governance, incident response and vendor coordination.',
          '2019 to 2020: QA.',
        ],
        zh: [
          '2020 至 2025 年：负责 40 多个机构共用的多租户政务云平台运维，包括容量与资源优化、存储与网络治理、故障处理和厂商协调。',
          '2019 至 2020 年：做测试（QA）。',
        ],
        ja: [
          '2020〜2025 年：40 以上の組織が利用する、マルチテナントの行政機関向けクラウド基盤の運用を担当しました。容量・資源の最適化、ストレージとネットワークの管理、障害対応、ベンダー調整を行いました。',
          '2019〜2020 年：品質保証を担当しました。',
        ],
      },
    },
    {
      id: 'tokyo-gas',
      kind: 'workshop',
      mark: 'TG',
      period: { en: 'Winter workshop', zh: '冬季工作坊', ja: '冬ワークショップ' },
      org: { en: 'Tokyo Gas', zh: '东京燃气', ja: '東京ガス' },
      role: { en: 'Member of Team F', zh: 'F 班成员', ja: 'F 班メンバー' },
      bullets: {
        en: ['Team F made a prototype. The repository, tokyogas_workshop_F, is public on GitHub.'],
        zh: ['F 班一起做了一个原型，仓库 tokyogas_workshop_F 公开在 GitHub 上。'],
        ja: ['F 班でプロトタイプを作成しました。リポジトリ tokyogas_workshop_F を GitHub で公開しています。'],
      },
    },
  ] as TimelineEntry[],
} as const;
