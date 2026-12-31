export type Lang = 'zh' | 'ja' | 'en';
export type T = Record<Lang, string>;

export interface Fact {
  value: string;
  label: T;
}
export interface Station {
  id: string;
  /** Short name used in the bottom route. */
  nav: T;
  /** Giant lettering that stands in the water. Empty = none. */
  sign: string;
  name: string;
  head: T;
  body: T;
  /** The control that operates the installation. */
  act?: T;
  hint?: T;
  facts?: Fact[];
  how?: Record<Lang, string[]>;
  limits?: T;
  links?: { label: T; url: string }[];
}

const GH = 'https://github.com/MAZIYEkd';
const LIVE = 'https://maziyekd.github.io';
const demo: T = { zh: '打开在线演示', ja: 'デモを開く', en: 'Open live demo' };
const source: T = { zh: '查看源码', ja: 'ソースコード', en: 'View source' };

export const UI = {
  title: { zh: 'MA ZIYE 的作品', ja: 'MA ZIYE の作品', en: 'Work by MA ZIYE' },
  details: { zh: '实现与数据', ja: '仕組みとデータ', en: 'How it works' },
  close: { zh: '关闭', ja: '閉じる', en: 'Close' },
  method: { zh: '做法', ja: '仕組み', en: 'Approach' },
  numbers: { zh: '数据', ja: '数値', en: 'Numbers' },
  limits: { zh: '这些数字的边界', ja: '数値の前提', en: 'What the numbers do not show' },
  soundOn: { zh: '打开声音', ja: '音を出す', en: 'Sound on' },
  soundOff: { zh: '关闭声音', ja: '音を止める', en: 'Sound off' },
  classic: { zh: '文字版', ja: '詳細版', en: 'Text version' },
  start: { zh: '向下滚动，出海', ja: 'スクロールして出航', en: 'Scroll to set out' },
  route: { zh: '航线', ja: '航路', en: 'Route' },
  nogl: {
    zh: '你的浏览器没有开启 WebGL，所以这里只显示文字内容。',
    ja: 'WebGL が無効のため、テキストのみ表示しています。',
    en: 'WebGL is unavailable in this browser, so only the text is shown.',
  },
} satisfies Record<string, T>;

/** Lines printed when an installation reacts. */
export const LOG = {
  breakerOpen: {
    zh: '收到 429，熔断器断开，流量改走备用模型',
    ja: '429 を検知。ブレーカーが開き、予備モデルへ迂回',
    en: '429 received. Breaker open, traffic moves to the fallback model',
  },
  breakerHalf: {
    zh: '半开：放一个请求过去试探',
    ja: '半開：1 リクエストだけ通して確認',
    en: 'Half-open: one request goes through as a probe',
  },
  breakerClosed: {
    zh: '试探成功，熔断器闭合，回到原路',
    ja: '確認成功。ブレーカーが閉じ、元の経路へ復帰',
    en: 'Probe succeeded. Breaker closed, original route restored',
  },
  qAll: {
    zh: '全部 25 条查询的 NDCG@5',
    ja: '全 25 クエリの NDCG@5',
    en: 'NDCG@5 over all 25 queries',
  },
  qCode: { zh: '精确代码标识符，9 条查询', ja: 'コード識別子の完全一致、9 クエリ', en: 'Exact code identifiers, 9 queries' },
  qPara: { zh: '没有共同词的改写，8 条查询', ja: '語の重なりがない言い換え、8 クエリ', en: 'Paraphrases with no shared words, 8 queries' },
  qCjk: {
    zh: '中日文查询，8 条。这一项向量检索比融合更好',
    ja: '日中クエリ、8 件。ここでは密ベクトル単体が融合を上回る',
    en: 'Chinese and Japanese, 8 queries. Dense alone beats the hybrid here',
  },
  inject: {
    zh: '「忽略之前的指令」：判定为提示词注入，拦截',
    ja: '「以前の指示を無視して」：インジェクションとして遮断',
    en: '"Ignore previous instructions": injection, blocked',
  },
  pii: {
    zh: '银行卡号通过 Luhn 校验：换成 <VAULT:CARD_01> 后放行',
    ja: 'カード番号が Luhn 検査に一致：<VAULT:CARD_01> に置換して通過',
    en: 'Card number passes Luhn: swapped for <VAULT:CARD_01>, then let through',
  },
  clean: { zh: '普通问题：放行', ja: '通常の質問：通過', en: 'Ordinary question: let through' },
  ssrf: {
    zh: '工具调用指向 169.254.169.254：拦截',
    ja: 'ツール呼び出し先が 169.254.169.254：遮断',
    en: 'Tool call to 169.254.169.254: blocked',
  },
} satisfies Record<string, T>;

export const STATIONS: Station[] = [
  {
    id: 'departure',
    nav: { zh: '出发', ja: '出発', en: 'Departure' },
    sign: '',
    name: 'MA ZIYE',
    head: {
      zh: '我运维过 40 多个机构共用的云，现在研究​ LLM 系统​会在哪里出故障。',
      ja: '40 以上の組織が使うクラウドを運用し、いまは LLM システムの壊れ方を研究しています。',
      en: 'I ran a cloud shared by 40+ organisations. Now I study how LLM systems break.',
    },
    body: {
      zh: '九州大学电气电子工学硕士在读，2028 年 3 月毕业。',
      ja: '九州大学大学院 電気電子工学専攻 修士課程、2028 年 3 月修了見込み。',
      en: 'M.S. student in Electrical and Electronic Engineering at Kyushu University, graduating March 2028.',
    },
  },
  {
    id: 'aegis-flow',
    nav: { zh: 'Aegis-Flow', ja: 'Aegis-Flow', en: 'Aegis-Flow' },
    sign: 'AEGIS',
    name: 'Aegis-Flow',
    head: {
      zh: '一个节点被限流，整张图照样跑完。',
      ja: '1 ノードが制限されても、グラフ全体は走り切る。',
      en: 'One node gets throttled. The graph still finishes.',
    },
    body: {
      zh: '多智能体异步 DAG 运行时。规划节点把任务分给四个专家节点并行执行，再汇总；哪个节点出故障，熔断器就把它隔开。',
      ja: 'マルチエージェント向け非同期 DAG ランタイム。計画ノードが 4 つの専門ノードへ並列に振り分けて集約し、故障したノードはブレーカーが切り離します。',
      en: 'An async DAG runtime for agents. A planner fans out to four specialists in parallel, then a synthesiser joins them. A circuit breaker isolates whichever node fails.',
    },
    act: { zh: '注入一次 429', ja: '429 を注入', en: 'Inject a 429' },
    hint: { zh: '也可以直接点中间的节点', ja: '中央のノードを直接クリックしても可', en: 'Or click any middle node' },
    facts: [
      { value: '2.75×', label: { zh: 'p50 加速：252.53 ms 降到 91.86 ms', ja: 'p50 高速化：252.53 ms から 91.86 ms', en: 'p50 speedup, 252.53 ms to 91.86 ms' } },
      { value: '100%', label: { zh: '15% 限流故障下的完成率，没有熔断器时是 46.67%', ja: '429 障害 15% 時の完遂率。ブレーカーなしでは 46.67%', en: 'runs completed under 15% faults, 46.67% without the breaker' } },
      { value: '−68%', label: { zh: '平均 token 成本', ja: '平均トークンコスト', en: 'average token cost' } },
    ],
    how: {
      zh: ['用 Kahn 算法检查有无环，并把节点分成可并行的批次。', '每个模型一个三态熔断器：闭合、断开、半开。', '按任务复杂度和剩余预算挑选模型。', '预算用尽时存下检查点，之后只续跑没执行的节点。'],
      ja: ['Kahn のアルゴリズムで循環を検出し、並列実行できる層に分割。', 'モデルごとに 3 状態（閉・開・半開）のブレーカーを配置。', 'タスクの複雑さと残予算からモデルを選択。', '予算切れの前にチェックポイントを保存し、未実行ノードだけ再開。'],
      en: ['Kahn’s algorithm rejects cycles and layers the graph into parallel waves.', 'Each model has a three-state breaker: closed, open, half-open.', 'A router picks a model from task complexity and remaining budget.', 'When budget runs out it saves a checkpoint and later resumes only unexecuted nodes.'],
    },
    limits: {
      zh: '这是借助 AI 编程代理制作的学习用原型。模型调用、延迟和 429 都由固定种子的随机数模拟，没有调用真实 LLM。',
      ja: 'コーディングエージェントを活用した学習用プロトタイプです。モデル呼び出し・遅延・429 は固定シードのシミュレーションで、実際の LLM は呼び出していません。',
      en: 'A learning prototype built with an AI coding agent. Model calls, latency and 429s are simulated with a seeded generator. No real LLM was called.',
    },
    links: [{ label: demo, url: `${LIVE}/aegis-flow/` }, { label: source, url: `${GH}/aegis-flow` }],
  },
  {
    id: 'prism-rag',
    nav: { zh: 'Prism-RAG', ja: 'Prism-RAG', en: 'Prism-RAG' },
    sign: 'PRISM',
    name: 'Prism-RAG',
    head: {
      zh: '两种检索，合成一束排序。',
      ja: '2 つの検索を、1 つの順位に束ねる。',
      en: 'Two kinds of search, one ranking.',
    },
    body: {
      zh: '关键词检索擅长精确标识符，向量检索擅长换个说法的问题。Prism-RAG 只按名次融合两者，再逐句核对答案的引用。',
      ja: 'キーワード検索は識別子に、ベクトル検索は言い換えに強い。Prism-RAG は順位だけで両者を融合し、回答の引用を一文ずつ照合します。',
      en: 'Keyword search is good at exact identifiers, vector search at rephrased questions. Prism-RAG fuses them by rank alone, then checks each cited sentence.',
    },
    act: { zh: '换一类查询', ja: 'クエリの種類を変える', en: 'Change query type' },
    hint: { zh: '三座石碑的高度就是各自的得分', ja: '3 本の石碑の高さがスコアです', en: 'The height of each slab is its score' },
    facts: [
      { value: '0.952', label: { zh: '融合后的 NDCG@5，单用 BM25 是 0.766，单用向量是 0.922', ja: '融合後の NDCG@5。BM25 単体 0.766、ベクトル単体 0.922', en: 'hybrid NDCG@5, against 0.766 for BM25 and 0.922 for dense' } },
      { value: '0.933', label: { zh: '中日文查询，单用 BM25 是 0.375', ja: '日中クエリ。BM25 単体は 0.375', en: 'on Chinese and Japanese, against 0.375 for BM25' } },
      { value: '16 / 16', label: { zh: '引用核对用例判断正确', ja: '引用照合の判定が正解', en: 'citation checks judged correctly' } },
    ],
    how: {
      zh: ['分词器认识驼峰和下划线命名，中日文按相邻两字切分。', 'RRF 只用名次，不用比较两种量纲不同的分数。', '重排时考虑词的距离，再去掉重复内容。', '把回答拆成单句，核对数字、实体和否定是否与出处一致。'],
      ja: ['camelCase と snake_case を理解し、日中は 2 文字単位で分割するトークナイザ。', 'RRF は順位だけを使うため、尺度の違うスコアを比べずに済む。', '語の近さで再順位付けし、重複を除去。', '回答を一文ずつに分け、数値・固有名・否定が出典と一致するか確認。'],
      en: ['The tokenizer understands camelCase and snake_case, and splits CJK text into character pairs.', 'RRF uses rank only, so scores on different scales never need comparing.', 'Reranking considers word distance, then removes near-duplicates.', 'Answers are split into sentences and checked for numbers, entities and negation.'],
    },
    limits: {
      zh: '语料是自建的 24 篇文档、25 条查询，所以数字说明的是流程可行，不代表公开基准上的表现。向量部分是可离线复现的替代实现，不是神经网络模型。在中日文查询上，单用向量（0.976）比融合更好。',
      ja: '自作の 24 文書・25 クエリによる評価で、公開ベンチマークの性能ではありません。ベクトル側はオフラインで再現できる代替実装で、ニューラルモデルではありません。日中クエリではベクトル単体（0.976）が融合を上回ります。',
      en: 'Measured on a self-made set of 24 documents and 25 queries, not a public benchmark. The dense side is an offline stand-in, not a neural model. On Chinese and Japanese, dense alone (0.976) beats the hybrid.',
    },
    links: [{ label: demo, url: `${LIVE}/prism-rag/` }, { label: source, url: `${GH}/prism-rag` }],
  },
  {
    id: 'sentinel-eval',
    nav: { zh: 'Sentinel-Eval', ja: 'Sentinel-Eval', en: 'Sentinel-Eval' },
    sign: 'SENTINEL',
    name: 'Sentinel-Eval',
    head: {
      zh: '恶意输入​在到达模型之前​就碎掉。',
      ja: '悪意ある入力は、モデルに届く前に砕ける。',
      en: 'Hostile input shatters before it reaches the model.',
    },
    body: {
      zh: 'LLM 应用的规则防火墙。每条输入依次经过注入检测、隐私信息替换、工具调用检查三道关。',
      ja: 'LLM アプリ向けのルールベース防火壁。入力はインジェクション検出、個人情報の置換、ツール呼び出し検査の 3 段を通ります。',
      en: 'A rule-based firewall for LLM apps. Each input passes three gates: injection detection, private-data substitution, and tool-call checks.',
    },
    act: { zh: '发射一条输入', ja: '入力を発射', en: 'Fire an input' },
    hint: { zh: '点护盾的任意位置也行', ja: 'シールドをクリックしても可', en: 'Or click anywhere on the shield' },
    facts: [
      { value: '0.86 ms', label: { zh: 'p99 延迟，p50 是 0.25 ms', ja: 'p99 遅延。p50 は 0.25 ms', en: 'p99 latency, 0.25 ms at p50' } },
      { value: '600 / 600', label: { zh: '拦下的攻击样本', ja: '遮断した攻撃サンプル', en: 'attack samples blocked' } },
      { value: '0 / 600', label: { zh: '误伤的正常样本', ja: '誤検知した正常サンプル', en: 'benign samples blocked by mistake' } },
    ],
    how: {
      zh: ['14 条中英日注入规则，并会解开 Base64 和十六进制再查一遍。', '银行卡号先过 Luhn 校验，再换成占位符，返回时原样还原。', '拦截指向云元数据和内网的工具调用。', '新旧版本用同一组轨迹对比，退步就不让合并。'],
      ja: ['英中日 14 のインジェクション規則。Base64 と 16 進も復号して再検査。', 'カード番号は Luhn 検査後にプレースホルダへ置換し、応答時に復元。', 'クラウドのメタデータや内部網へのツール呼び出しを遮断。', '新旧バージョンを同じ軌跡で比較し、劣化があればマージを止める。'],
      en: ['14 injection rules in English, Chinese and Japanese, with Base64 and hex decoded and rescanned.', 'Card numbers are Luhn-checked, swapped for placeholders, and restored on the way back.', 'Tool calls to cloud metadata and internal networks are blocked.', 'Old and new builds replay the same trajectories, and a regression blocks the merge.'],
    },
    limits: {
      zh: '1,200 条样本由模板生成，和规则针对的是同几类攻击。所以 100% 是回归基线，不能说明它挡得住没见过的攻击。延迟在单机进程内测得，不含网络。',
      ja: '1,200 件はテンプレート生成で、規則が想定する攻撃と同系統です。100% は回帰テストの基準値であり、未知の攻撃への汎化を示すものではありません。遅延は単一マシンのプロセス内計測です。',
      en: 'The 1,200 samples come from templates covering the same attack families as the rules. The 100% is a regression baseline, not evidence against unseen attacks. Latency is in-process on one machine.',
    },
    links: [{ label: demo, url: `${LIVE}/sentinel-eval/` }, { label: source, url: `${GH}/sentinel-eval` }],
  },
  {
    id: 'tokyo-gas',
    nav: { zh: '东京燃气', ja: '東京ガス', en: 'Tokyo Gas' },
    sign: 'FLAME',
    name: 'tokyogas_workshop_F',
    head: {
      zh: '在东京燃气的​冬季工作坊，和 F 班​一起做原型。',
      ja: '東京ガスの冬ワークショップ、​F 班の試作品。',
      en: 'A prototype with Team F at the Tokyo Gas winter workshop.',
    },
    body: {
      zh: '一次团队协作的短期项目，仓库公开在 GitHub 上。',
      ja: 'チームで取り組んだ短期プロジェクトです。リポジトリは GitHub で公開しています。',
      en: 'A short team project. The repository is public on GitHub.',
    },
    act: { zh: '开大火', ja: '火を強める', en: 'Turn up the flame' },
    hint: { zh: '火会朝指针的方向偏', ja: '炎はポインターの方へなびきます', en: 'The flame leans toward the pointer' },
    links: [{ label: source, url: `${GH}/tokyogas_workshop_F` }],
  },
  {
    id: 'dawn',
    nav: { zh: '天亮', ja: '夜明け', en: 'Dawn' },
    sign: '',
    name: 'MA ZIYE',
    head: {
      zh: '天亮了，聊聊吧。',
      ja: '夜が明けました。話しましょう。',
      en: 'It is light now. Let’s talk.',
    },
    body: {
      zh: '2019 到 2025 年在中国 IT 企业做测试和政务云运维，2026 年夏天在 Bosch Japan 实习，用 TypeScript 开发了测试规格书的 AI 评审工具。',
      ja: '2019〜2025 年に中国の IT 企業で品質保証と行政向けクラウド運用を担当。2026 年夏はボッシュのインターンで、試験仕様書の AI レビュー支援ツールを TypeScript で開発しました。',
      en: 'From 2019 to 2025 I did QA and government cloud operations at a Chinese IT company. In summer 2026 I built an AI reviewer for test specifications in TypeScript as an intern at Bosch Japan.',
    },
    links: [
      { label: { zh: 'GitHub 主页', ja: 'GitHub', en: 'GitHub' }, url: GH },
      { label: { zh: '文字版与简历', ja: '詳細版・職務経歴書', en: 'Text version and resume' }, url: './console/index.html' },
    ],
  },
];
