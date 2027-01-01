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
  // Shown on the ending screen, the text page and the resume. Empty hides all three.
  email: 'ma.ziye.708@s.kyushu-u.ac.jp',
} as const;

export const GITHUB_ROOT_URL = `https://github.com/${IDENTITY.githubHandle}`;
const EVIDENCE_URL = `${GITHUB_ROOT_URL}/${IDENTITY.githubHandle}.github.io/tree/main/evidence`;

/** Proper nouns and library names read the same in every language. */
const same = (items: string[]): TrilingualList => ({ en: items, zh: items, ja: items });

export interface Figure {
  value: string;
  label: TrilingualText;
}

export interface HeadlineFigure extends Figure {
  project: Project['id'];
  /** Section of this page that explains the figure. */
  href: string;
}

export interface Project {
  id: 'kumamoto-bus-ontime' | 'fukuoka-warning-guide' | 'kv-lab' | 'trace-diff' | 'aegis-flow' | 'prism-rag' | 'sentinel-eval';
  name: string;
  /** Address of the running version, if there is one. */
  studioUrl?: string;
  repoUrl: string;
  evidenceUrl: string;
  /** How the figures were obtained. */
  methodTag: TrilingualText;
  category: TrilingualText;
  summary: TrilingualText;
  figures: Figure[];
  limits: TrilingualText;
  resumeBullets: TrilingualList;
  techStack: string[];
}

export interface PrototypeProject {
  id: string;
  name: string;
  repoUrl: string;
  methodTag: TrilingualText;
  description: TrilingualText;
}

export interface TimelineEntry {
  id: 'kyushu-university' | 'tokyo-gas';
  /** Two letters for the round mark beside the entry. */
  mark: string;
  period: TrilingualText;
  org: TrilingualText;
  role: TrilingualText;
  location: TrilingualText;
  bullets: TrilingualList;
}

export interface SkillGroup {
  id: string;
  category: TrilingualText;
  items: TrilingualList;
}

export interface SpokenLanguage {
  code: Locale;
  label: TrilingualText;
  level: TrilingualText;
}

export const PROFILE_CONFIG = {
  ...IDENTITY,
  /** The 3D home page, one level above this one. */
  homeUrl: '../',
  siteUrl: 'https://maziyekd.github.io/',
  githubProfileUrl: GITHUB_ROOT_URL,
  evidenceUrl: EVIDENCE_URL,

  localizedName: {
    en: IDENTITY.displayName,
    zh: IDENTITY.displayName,
    ja: IDENTITY.displayName,
  } as TrilingualText,

  roleTitle: {
    en: 'Cloud services on public data, and tools for LLM systems',
    zh: '公开数据云服务与大模型开发工具',
    ja: '公開データのクラウドサービスと LLM 開発ツール',
  } as TrilingualText,

  universityLocalized: {
    en: 'M.S. student at Kyushu University',
    zh: '九州大学 硕士在读',
    ja: '九州大学大学院 修士課程',
  } as TrilingualText,

  locationLocalized: {
    en: 'Fukuoka / Tokyo, Japan (UTC+9)',
    zh: '日本 福冈 / 东京 (UTC+9)',
    ja: '日本 福岡 / 東京 (UTC+9)',
  } as TrilingualText,

  focus: {
    en: 'Cloud data services, LLM inference and tracing',
    zh: '云端数据服务、LLM 推理与性能追踪',
    ja: 'クラウドのデータサービス、LLM の推論とトレース解析',
  } as TrilingualText,

  heroTagline: {
    en: 'Two cloud services answer everyday questions with public data: how late a bus usually is, and what a weather warning asks of you. Five smaller tools look at LLM systems: memory, traces, and where they break. The weak results are listed too.',
    zh: '两个云服务用公开数据回答身边的问题：公交平时晚几分钟，气象警报到底要你做什么。另外五个小工具研究大模型系统：显存占用、trace 对比，还有容易出问题的地方。效果不好的结果也写在这里。',
    ja: '公開データで身近な疑問に答えるクラウドサービスが 2 つ。バスはふだん何分遅れるのか、気象警報が出たら何をすればよいのか。ほかの 5 つは LLM システムのメモリ、トレース、弱点を調べる小さなツールです。良くない結果も載せています。',
  } as TrilingualText,

  summary: {
    en: 'M.S. student at Kyushu University. I build cloud services on public data and small tools for LLM systems. kumamoto-bus-ontime (AWS) records live bus data and works out usual delays and missed changes. fukuoka-warning-guide (Google Cloud) explains weather warnings in four kinds of language. kv-lab sizes KV caches, trace-diff compares traces, and three experiments test model rate limits, multilingual search and prompt injection.',
    zh: '九州大学硕士在读，用公开数据做云服务，也做大模型系统的小工具。kumamoto-bus-ontime（AWS）记录公交实时数据，计算平时的晚点和换乘失败的比例。fukuoka-warning-guide（Google Cloud）用四种文字说明气象警报。kv-lab 计算 KV 缓存，trace-diff 对比 trace，另有三个实验，分别测试模型限流、多语言检索和提示词注入。',
    ja: '九州大学大学院 修士課程に在籍。公開データを使うクラウドサービスと、LLM システム向けの小さなツールを作っています。kumamoto-bus-ontime（AWS）はバスのリアルタイム情報を記録し、ふだんの遅れと乗り継ぎに失敗する割合を計算します。fukuoka-warning-guide（Google Cloud）は気象警報を 4 種類の言葉で説明します。ほかに KV キャッシュを計算する kv-lab、トレースを比べる trace-diff と、3 つの検証用プロジェクトがあります。',
  } as TrilingualText,

  headlineFigures: [
    {
      value: '70 / 359',
      project: 'kumamoto-bus-ontime',
      href: '#services',
      label: {
        en: 'records of a bus leaving “exactly on time” that had really left early',
        zh: '次“分秒不差”的公交记录，其实是提前开走的',
        ja: '件の「定刻ちょうど」の記録が、実際は早発でした',
      },
    },
    {
      value: '1,805',
      project: 'fukuoka-warning-guide',
      href: '#services',
      label: {
        en: 'of 1,805 municipalities in the same state as on JMA’s page, after replaying a week of telegrams',
        zh: '个市区町村（共 1,805 个）重放一周电文后，和气象厅官网一致',
        ja: '市区町村（全 1,805）で、1 週間の電文を再生した結果が気象庁のページと一致',
      },
    },
    {
      value: '56.9×',
      project: 'kv-lab',
      href: '#kv-calculator',
      label: {
        en: 'smaller KV cache for DeepSeek-V3 than a hypothetical full multi-head one (calculated)',
        zh: 'DeepSeek-V3 的 KV 缓存压缩倍数，对比的是假想的完整多头缓存（计算值）',
        ja: 'DeepSeek-V3 の KV キャッシュの圧縮倍率。比較対象は仮想の完全なマルチヘッド構成（計算値）',
      },
    },
    {
      value: '84.4%',
      project: 'aegis-flow',
      href: '#systems',
      label: {
        en: 'of simulated workflows finish with 30% of calls failing. Plain retry: 42.9%',
        zh: '三成调用失败时跑完的工作流（模拟）。单纯重试是 42.9%',
        ja: '呼び出しの 3 割が失敗するときの完走率（シミュレーション）。再試行のみでは 42.9%',
      },
    },
    {
      value: '0.835',
      project: 'prism-rag',
      href: '#systems',
      label: {
        en: 'NDCG@10 of my keyword search on SciFact. My hybrid search: 0.574',
        zh: '关键词检索在 SciFact 上的 NDCG@10。混合检索只有 0.574',
        ja: 'SciFact でのキーワード検索の NDCG@10。ハイブリッド検索は 0.574',
      },
    },
    {
      value: '18.7%',
      project: 'sentinel-eval',
      href: '#systems',
      label: {
        en: 'of 930 human-written injections caught. Ordinary instructions blocked: 0 of 52,002',
        zh: '拦下的人写注入攻击，共 930 条。普通指令误拦 0 条，共 52,002 条',
        ja: '人が書いた攻撃 930 件の検出率。通常の指示の誤検出は 52,002 件中 0 件',
      },
    },
  ] as HeadlineFigure[],

  services: [
    {
      id: 'kumamoto-bus-ontime',
      name: 'kumamoto-bus-ontime',
      repoUrl: 'https://github.com/MAZIYEkd/kumamoto-bus-ontime',
      evidenceUrl: `${EVIDENCE_URL}/kumamoto_bus_ontime`,
      methodTag: { en: 'AWS, live data', zh: 'AWS，实时数据', ja: 'AWS・実データ' },
      category: {
        en: 'How late Kumamoto’s buses usually are',
        zh: '熊本公交平时晚几分钟',
        ja: '熊本のバスのふだんの遅れ',
      },
      summary: {
        en: 'Kumamoto’s four bus operators publish live data, but only for this moment. This service stores it every minute and works out the usual delay for each line, stop and hour, and how often a change between two lines is missed.',
        zh: '熊本的四家公交公司公开了实时数据，但只有此刻的状态。这个服务每分钟存一次，算出每条线在每个站、每个时段平时晚多少，以及两条线之间换乘赶不上的比例。',
        ja: '熊本のバス 4 社はリアルタイム情報を公開していますが、分かるのは今の状態だけです。毎分保存して、路線・停留所・時間帯ごとのふだんの遅れと、乗り継ぎに間に合わない割合を計算します。',
      },
      figures: [
        {
          value: '70 / 359',
          label: {
            en: 'records of “exactly on time” were buses that had left early. The feed never shows one as early, the vehicle positions prove it',
            zh: '次“分秒不差”的记录其实是提前开走的。官方数据从不显示早到，要靠车辆位置才能证明',
            ja: '件の「定刻ちょうど」が、実際は早発でした。公開データには早発が出ないため、車両の位置から確かめました',
          },
        },
        {
          value: '0',
          label: {
            en: 'differences when the delay of 10,967 stop passings was worked out again by separate code',
            zh: '处不一致：10,967 次到站的晚点时间，用另写的程序重算了一遍',
            ja: '件の不一致。10,967 回の通過の遅れを、別のプログラムで計算し直して照合',
          },
        },
        {
          value: '6.4%',
          label: {
            en: 'of 10,886 stop passings were five or more minutes late, on one snowy holiday afternoon',
            zh: '的到站晚 5 分钟以上，共 10,886 次，来自元旦下雪的一个下午',
            ja: 'の通過が 5 分以上の遅れ（10,886 回中）。雪の降る元日の午後だけの値です',
          },
        },
      ],
      limits: {
        en: 'The first figures are from 1 January 2027 only and say nothing about a normal weekday. Early departures are a lower bound. Parts of the code are adapted from Eugene Bus Watch (MIT), as the README explains. Bus data: 九州産交バス, 熊本都市バス, 熊本電鉄バス, 熊本バス, CC BY 4.0.',
        zh: '目前的数字只来自 2027 年 1 月 1 日，不能代表平日。提前开走的次数只是下限。部分代码改自 Eugene Bus Watch（MIT 许可），README 里有说明。公交数据来自九州産交バス、熊本都市バス、熊本電鉄バス、熊本バス，许可为 CC BY 4.0。',
        ja: '今の数値は 2027 年 1 月 1 日だけのもので、平日の状況は分かりません。早発の件数は下限です。コードの一部は Eugene Bus Watch（MIT ライセンス）をもとにしており、README に記載しています。バスのデータは九州産交バス、熊本都市バス、熊本電鉄バス、熊本バス（CC BY 4.0）。',
      },
      resumeBullets: {
        en: [
          'AWS Lambda polls eight GTFS Realtime feeds every minute into S3. DuckDB compares them with the timetable once an hour. Terraform and GitHub Actions (OIDC) deploy it without stored keys.',
          'Found that the feeds record early buses as on time: 70 of 359 such records, proven from vehicle positions. 10,967 delays recomputed by separate code, 0 differences. Parts adapted from an MIT project.',
        ],
        zh: [
          'AWS Lambda 每分钟把八个 GTFS 实时数据源存进 S3，每小时用 DuckDB 和时刻表比对。用 Terraform 和 GitHub Actions（OIDC）部署，不保存密钥。',
          '发现官方数据把早发的车记成准点：359 次里有 70 次，用车辆位置证实。10,967 次晚点用另写的程序重算，没有不一致。部分代码改自一个 MIT 项目。',
        ],
        ja: [
          'AWS Lambda が 8 つの GTFS リアルタイムフィードを毎分 S3 に保存し、DuckDB が 1 時間ごとに時刻表と照合します。Terraform と GitHub Actions（OIDC）で、鍵を保存せずにデプロイします。',
          '早発のバスが定刻と記録されていることを発見（359 件中 70 件、車両の位置で確認）。10,967 件の遅れを別のプログラムで再計算し、不一致は 0 件。一部は MIT ライセンスのプロジェクトをもとにしています。',
        ],
      },
      techStack: ['AWS Lambda', 'S3', 'DuckDB', 'Terraform', 'Python', 'TypeScript'],
    },
    {
      id: 'fukuoka-warning-guide',
      name: 'fukuoka-warning-guide',
      repoUrl: 'https://github.com/MAZIYEkd/fukuoka-warning-guide',
      evidenceUrl: `${EVIDENCE_URL}/fukuoka_warning_guide`,
      methodTag: { en: 'Google Cloud, live data', zh: 'Google Cloud，实时数据', ja: 'Google Cloud・実データ' },
      category: {
        en: 'What a weather warning asks of you',
        zh: '气象警报到底要你做什么',
        ja: '気象警報が出たら何をするか',
      },
      summary: {
        en: 'Japan’s weather agency issues warnings, but only the municipality tells people to evacuate. 57% of 1,446 municipalities find the difference hard to explain. This service reads the agency’s telegrams every minute and explains what is in force in Fukuoka’s 60 municipalities, in Japanese, easy Japanese, Chinese and English.',
        zh: '气象厅发布警报，叫居民避难的却是市町村。1,446 个市区町村里，57% 觉得很难讲清这个区别。这个服务每分钟读取气象厅的电文，用中文、英文、日文和简单日语说明福冈县 60 个市町村正在生效的警报。',
        ja: '警報を出すのは気象庁ですが、避難指示を出すのは市町村です。1,446 市区町村の 57% が、この違いを説明しにくいと答えました。気象庁の電文を毎分読み、福岡県 60 市町村で発表中の警報を、日本語・やさしい日本語・中国語・英語で説明します。',
      },
      figures: [
        {
          value: '1,805',
          label: {
            en: 'of 1,805 municipalities in the same state as on JMA’s own page, after replaying a week of 1,905 telegrams',
            zh: '个市区町村（共 1,805 个）和气象厅官网一致，测试重放了一周的 1,905 份电文',
            ja: '市区町村（全 1,805）で気象庁のページと一致。1 週間分の電文 1,905 通を再生して確認',
          },
        },
        {
          value: '484',
          label: {
            en: 'differences in 1,365,308 comparisons, all from warnings issued within a minute of the snapshot',
            zh: '处差异，出自 1,365,308 次比对，都是警报和快照几乎同时发布造成的',
            ja: '件の差（1,365,308 回の比較）。すべて警報と集約電文がほぼ同時に出たためです',
          },
        },
        {
          value: '118 s',
          label: {
            en: 'median time from issue until the telegram could be read in the public feed (48 telegrams)',
            zh: '从发布到能在公开数据里读到的中位时间（48 份电文）',
            ja: '発表から公開フィードで読めるまでの時間の中央値（電文 48 通）',
          },
        },
      ],
      limits: {
        en: 'Warnings are issued per municipality, so Fukuoka City is one area. The highest levels and river floods were only tested with JMA’s samples. No official has reviewed the texts, and it does not replace the alerts on your phone. Source: Japan Meteorological Agency, processed.',
        zh: '警报只细到市町村，福冈市整体算一个区域。最高等级的警报和河流泛滥只用气象厅的样例测过。文字没有请官方人员审阅，也不能代替手机上的紧急警报。来源：日本气象厅，经加工。',
        ja: '警報の単位は市町村までで、福岡市は 1 区域です。高いレベルの警報と河川の氾濫は気象庁のサンプルでしか試せていません。文章は公的機関の確認を受けておらず、携帯電話の緊急速報の代わりにはなりません。出典：気象庁（加工して作成）。',
      },
      resumeBullets: {
        en: [
          'Cloud Run reads the weather agency’s XML telegrams every minute and keeps the state in Firestore. A late telegram cannot overwrite a newer one, and a page with old data says so at the top.',
          'Replaying a week of 1,905 telegrams gave the official state for all 1,805 municipalities in Japan. Fixed texts in Japanese, easy Japanese, Chinese and English, none written by a language model at run time.',
        ],
        zh: [
          'Cloud Run 每分钟读取气象厅的 XML 电文，状态存在 Firestore。迟到的电文不会覆盖更新的状态，数据过旧时页面顶部会提示。',
          '重放一周的 1,905 份电文，全国 1,805 个市区町村的结果都和官网一致。说明文字是固定模板，有中文、英文、日文和简单日语，运行时不用大模型生成。',
        ],
        ja: [
          'Cloud Run が気象庁の XML 電文を毎分読み、状態を Firestore に保存。遅れて届いた電文は新しい状態を上書きせず、データが古いときはページの先頭で知らせます。',
          '1 週間分の電文 1,905 通を再生し、全国 1,805 市区町村で公式ページと同じ結果に。説明は日本語・やさしい日本語・中国語・英語の定型文で、実行時に生成 AI は使いません。',
        ],
      },
      techStack: ['Cloud Run', 'Firestore', 'Cloud Scheduler', 'Terraform', 'Python'],
    },
  ] as Project[],

  featuredTools: [
    {
      id: 'kv-lab',
      name: 'kv-lab',
      studioUrl: 'https://maziyekd.github.io/kv-lab/',
      repoUrl: 'https://github.com/MAZIYEkd/kv-lab',
      evidenceUrl: `${EVIDENCE_URL}/kv_lab`,
      methodTag: { en: 'calculated', zh: '公式计算', ja: '計算値' },
      category: {
        en: 'KV-cache memory and roofline calculator',
        zh: 'KV 缓存显存与 Roofline 计算器',
        ja: 'KV キャッシュのメモリとルーフラインの計算',
      },
      summary: {
        en: 'Works out how much GPU memory a KV cache needs, using published model configurations and GPU datasheets. It also estimates speed with a roofline model and steps through how PagedAttention hands out memory blocks. Nothing was run on a GPU, so the speeds are estimates.',
        zh: '根据公开的模型结构和 GPU 规格书，计算 KV 缓存要占多少显存。还能用 Roofline 模型估算速度，一步步演示 PagedAttention 怎样分配内存块。没有在 GPU 上实测，速度都是估算值。',
        ja: '公開されているモデル構成と GPU のデータシートから、KV キャッシュに必要なメモリを計算します。ルーフラインモデルによる速度の見積もりと、PagedAttention のブロック割り当てを 1 ステップずつ追う機能もあります。GPU での実測はしておらず、速度は推定値です。',
      },
      figures: [
        {
          value: '56.9×',
          label: {
            en: 'smaller KV cache for DeepSeek-V3 (70,272 bytes per token in BF16) than a hypothetical full multi-head cache of 128 heads × 128 dimensions. No such model exists',
            zh: 'DeepSeek-V3 的 KV 缓存压缩倍数，BF16 下每 token 70,272 字节。对比的是假想的完整多头缓存（128 头 × 128 维），不是真实模型',
            ja: 'DeepSeek-V3 の KV キャッシュの圧縮倍率。BF16 で 1 トークン 70,272 バイト。比較対象は 128 ヘッド × 128 次元と仮定した完全なマルチヘッド構成で、実在のモデルではありません',
          },
        },
        {
          value: '160.0 KiB',
          label: {
            en: 'of KV cache per token for Llama 3.1 70B in FP8',
            zh: 'Llama 3.1 70B 在 FP8 下每个 token 的 KV 缓存',
            ja: 'Llama 3.1 70B の 1 トークンあたりの KV キャッシュ（FP8）',
          },
        },
        {
          value: '0',
          label: {
            en: 'third-party packages needed by the Python part',
            zh: '个第三方包，Python 部分只用标准库',
            ja: '個の外部パッケージ。Python 部分は標準ライブラリのみ',
          },
        },
      ],
      limits: {
        en: 'Traffic between GPUs, kernel launch time, speculative decoding and prefix caching are left out. The speed estimates assume 55% of peak compute and 70% of memory bandwidth. Neither value was measured.',
        zh: '没有计入 GPU 之间的通信、内核启动时间、投机解码和前缀缓存。速度估算假设能用到 55% 的峰值算力和 70% 的显存带宽，这两个数没有实测过。',
        ja: 'GPU 間の通信、カーネルの起動時間、投機的デコード、プレフィックスキャッシュは含みません。速度は、演算性能の 55%、メモリ帯域の 70% を使えると仮定した推定です。どちらの値も実測していません。',
      },
      resumeBullets: {
        en: [
          'Calculates KV-cache size per token for MHA, GQA, MQA and the MLA design in DeepSeek-V3, which needs 70,272 bytes per token in BF16. That is 56.9 times smaller than a hypothetical full multi-head cache with 128 heads of 128 dimensions.',
          'A Python command line that uses only the standard library, and a browser version with a memory breakdown, a roofline chart and a PagedAttention simulation. Speeds are estimates, not measurements.',
        ],
        zh: [
          '计算 MHA、GQA、MQA 和 DeepSeek-V3 所用 MLA 的单 token KV 缓存。MLA 在 BF16 下每 token 占 70,272 字节，是假想的完整多头缓存（128 头 × 128 维）的 1/56.9。',
          'Python 命令行只用标准库，另有浏览器版，可以看显存构成、Roofline 图和 PagedAttention 模拟。速度是估算值，不是实测。',
        ],
        ja: [
          'MHA・GQA・MQA と、DeepSeek-V3 の MLA について、1 トークンあたりの KV キャッシュを計算します。MLA は BF16 で 70,272 バイト。仮想の完全なマルチヘッド構成（128 ヘッド × 128 次元）の 56.9 分の 1 です。',
          'Python のコマンドラインは標準ライブラリだけで動きます。ブラウザ版では、メモリの内訳、ルーフライン図、PagedAttention のシミュレーションを確認できます。速度は推定値で、実測ではありません。',
        ],
      },
      techStack: ['Python', 'PagedAttention', 'Roofline', 'React', 'TypeScript'],
    },
    {
      id: 'trace-diff',
      name: 'trace-diff',
      studioUrl: 'https://maziyekd.github.io/trace-diff/',
      repoUrl: 'https://github.com/MAZIYEkd/trace-diff',
      evidenceUrl: `${EVIDENCE_URL}/trace_diff`,
      methodTag: { en: 'runs in your browser', zh: '在浏览器本地运行', ja: 'ブラウザ内で動作' },
      category: {
        en: 'Compare two traces and their critical paths',
        zh: '对比两份 trace 和它们的关键路径',
        ja: '2 つのトレースとクリティカルパスの比較',
      },
      summary: {
        en: 'Open a trace from before a change and one from after. It shows which operations got faster or slower, and whether each one is on the critical path. A slowdown hidden behind a longer parallel branch does not lengthen the whole run. Files stay in the browser.',
        zh: '打开改动前后的两份 trace，就能看到哪些操作变快或变慢，以及它们在不在关键路径上。如果变慢的操作被一条更长的并行分支盖住，总耗时不会增加。文件只在浏览器里处理，不会上传。',
        ja: '変更前と変更後のトレースを開くと、どの処理が速くなったか遅くなったか、それがクリティカルパス上にあるかを表示します。より長い並列処理に隠れた遅れは、全体の時間を延ばしません。ファイルはブラウザ内だけで処理し、送信しません。',
      },
      figures: [
        {
          value: '3',
          label: {
            en: 'trace formats, detected automatically: OTLP JSON, Chrome Trace and flat JSON',
            zh: '种 trace 格式，自动识别：OTLP JSON、Chrome Trace、扁平 JSON',
            ja: '種類のトレース形式を自動判別（OTLP JSON、Chrome Trace、単純な JSON 配列）',
          },
        },
        {
          value: 'BigInt',
          label: {
            en: 'subtraction for 19-digit OTLP nanosecond timestamps, so they are not rounded first',
            zh: '整数相减，OTLP 的 19 位纳秒时间戳不会先被舍入',
            ja: 'で引き算し、OTLP の 19 桁のナノ秒時刻が先に丸められるのを防止',
          },
        },
        {
          value: 'CI',
          label: {
            en: 'use from the command line: it writes a Markdown report and can fail a build that got slower',
            zh: '中可用命令行运行，输出 Markdown 报告，变慢超过设定比例就让构建失败',
            ja: 'でもコマンドラインで使用可能。Markdown の報告を出力し、設定した割合以上に遅くなったビルドを失敗にできます',
          },
        },
      ],
      limits: {
        en: 'It compares one run with one other run, so it cannot show variance or replace a load test. The three sample pairs are made-up examples written for this project, not recordings of a real system. If there is a wait between two steps joined by depends_on, the critical path leaves it out.',
        zh: '只比较两次运行，看不出波动，代替不了压测。自带的三组样例是为演示编写的，不是真实系统的记录。用 depends_on 连接的两步之间如果有等待，关键路径会漏掉这段时间。',
        ja: '1 回ずつの実行を比べるだけなので、ばらつきは分からず、負荷試験の代わりにはなりません。付属の 3 組のサンプルはデモ用に作ったもので、実際のシステムの記録ではありません。depends_on でつないだ処理の間に待ち時間があると、その分がクリティカルパスから抜けます。',
      },
      resumeBullets: {
        en: [
          'Reads OTLP JSON, Chrome Trace and flat JSON. Merges overlapping child spans before computing self-time, then follows the critical path backwards through parent and depends_on links.',
          'A Python command line that uses only the standard library, writes a Markdown report and can fail a CI build. The browser version sends no files anywhere. The three sample pairs are made-up examples.',
        ],
        zh: [
          '支持 OTLP JSON、Chrome Trace 和扁平 JSON。先合并重叠的子 span 再算自身耗时，然后沿父子关系和 depends_on 往回找关键路径。',
          'Python 命令行只用标准库，能输出 Markdown 报告，也能让 CI 构建失败。浏览器版不上传文件。自带的三组样例是为演示编写的。',
        ],
        ja: [
          'OTLP JSON、Chrome Trace、単純な JSON 配列に対応。重なった子スパンをまとめてから自己時間を計算し、親子関係と depends_on をたどってクリティカルパスを後ろから求めます。',
          'Python のコマンドラインは標準ライブラリだけで動き、Markdown の報告を出力し、CI のビルドを失敗にすることもできます。ブラウザ版はファイルを送信しません。付属のサンプル 3 組はデモ用に作ったものです。',
        ],
      },
      techStack: ['Python', 'OTLP', 'Chrome Trace', 'React', 'TypeScript'],
    },
  ] as Project[],

  flagshipProjects: [
    {
      id: 'aegis-flow',
      name: 'aegis-flow',
      studioUrl: 'https://maziyekd.github.io/aegis-flow/',
      repoUrl: 'https://github.com/MAZIYEkd/aegis-flow',
      evidenceUrl: `${EVIDENCE_URL}/aegis_flow`,
      methodTag: { en: 'simulation', zh: '模拟', ja: 'シミュレーション' },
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
      name: 'prism-rag',
      studioUrl: 'https://maziyekd.github.io/prism-rag/',
      repoUrl: 'https://github.com/MAZIYEkd/prism-rag',
      evidenceUrl: `${EVIDENCE_URL}/prism_rag`,
      methodTag: { en: 'public datasets', zh: '公开数据集', ja: '公開データセット' },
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
      name: 'sentinel-eval',
      studioUrl: 'https://maziyekd.github.io/sentinel-eval/',
      repoUrl: 'https://github.com/MAZIYEkd/sentinel-eval',
      evidenceUrl: `${EVIDENCE_URL}/sentinel_eval`,
      methodTag: { en: 'rules only', zh: '纯规则', ja: 'ルールのみ' },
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

  additionalPrototypes: [
    {
      id: 'tokyogas-workshop-f',
      name: 'tokyogas_workshop_F',
      repoUrl: 'https://github.com/MAZIYEkd/tokyogas_workshop_F',
      methodTag: { en: 'team project', zh: '团队项目', ja: 'チーム開発' },
      description: {
        en: 'A web prototype made with Team F at the Tokyo Gas winter workshop. We worked and presented in Japanese. The public repository only holds a README.',
        zh: '在东京燃气冬季工作坊和 F 班成员一起做的网页原型，讨论和汇报都用日语。公开仓库里目前只有 README。',
        ja: '東京ガスの冬ワークショップで、F 班のメンバーと作成した Web プロトタイプです。議論も発表も日本語で行いました。公開リポジトリにあるのは README だけです。',
      },
    },
  ] as PrototypeProject[],

  skillMatrix: [
    {
      id: 'cloud',
      category: { en: 'Cloud and data', zh: '云与数据', ja: 'クラウド・データ' },
      items: same(['AWS (Lambda, S3, CloudFront)', 'Google Cloud (Cloud Run, Firestore)', 'Terraform', 'DuckDB', 'Parquet', 'GTFS Realtime']),
    },
    {
      id: 'inference',
      category: { en: 'Inference and tracing', zh: '推理与性能追踪', ja: '推論・トレース解析' },
      items: {
        en: ['KV-cache sizing (MHA, GQA, MLA)', 'Roofline models', 'PagedAttention simulation', 'OTLP and Chrome Trace', 'Critical-path analysis'],
        zh: ['KV 缓存计算（MHA、GQA、MLA）', 'Roofline 模型', 'PagedAttention 模拟', 'OTLP 与 Chrome Trace', '关键路径分析'],
        ja: ['KV キャッシュの計算（MHA・GQA・MLA）', 'ルーフラインモデル', 'PagedAttention のシミュレーション', 'OTLP・Chrome Trace', 'クリティカルパス解析'],
      },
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
      id: 'backend',
      category: { en: 'Backend and tooling', zh: '后端与工具', ja: 'バックエンド・開発環境' },
      items: same(['Python (asyncio)', 'FastAPI', 'Pydantic', 'pytest', 'GitHub Actions', 'Docker', 'Linux']),
    },
    {
      id: 'frontend',
      category: { en: 'Frontend', zh: '前端', ja: 'フロントエンド' },
      items: {
        en: ['TypeScript', 'React', 'Vite', 'SVG charts', 'Keyboard navigation', 'Sites in three languages'],
        zh: ['TypeScript', 'React', 'Vite', 'SVG 图表', '键盘操作', '三语网站'],
        ja: ['TypeScript', 'React', 'Vite', 'SVG のグラフ', 'キーボード操作', '3 言語のサイト'],
      },
    },
  ] as SkillGroup[],

  spokenLanguages: [
    {
      code: 'zh',
      label: { en: 'Chinese', zh: '中文', ja: '中国語' },
      level: { en: 'native', zh: '母语', ja: '母語' },
    },
    {
      code: 'ja',
      label: { en: 'Japanese', zh: '日语', ja: '日本語' },
      level: {
        en: 'graduate study and a team workshop in Japan',
        zh: '在日本读研，参加过团队工作坊',
        ja: '大学院での研究、チームでのワークショップ',
      },
    },
    {
      code: 'en',
      label: { en: 'English', zh: '英语', ja: '英語' },
      level: {
        en: 'technical reading and writing',
        zh: '技术阅读与写作',
        ja: '技術文書の読み書き',
      },
    },
  ] as SpokenLanguage[],

  timeline: [
    {
      id: 'kyushu-university',
      mark: 'KU',
      period: { en: 'In progress', zh: '在读', ja: '在学中' },
      org: { en: 'Kyushu University', zh: '九州大学', ja: '九州大学大学院' },
      role: { en: 'M.S. student', zh: '硕士在读', ja: '修士課程' },
      location: { en: 'Fukuoka, Japan', zh: '日本 福冈', ja: '福岡県福岡市' },
      bullets: {
        en: [
          'Built two cloud services on public data: kumamoto-bus-ontime on AWS, and fukuoka-warning-guide on Google Cloud.',
          'Built kv-lab, a calculator for KV-cache memory with a roofline model and a PagedAttention simulation, and trace-diff, which compares two traces and their critical paths in the browser.',
          'Maintain three smaller experiments, aegis-flow, prism-rag and sentinel-eval. Each has pytest tests and a browser demo, and their weak points are listed on this page.',
        ],
        zh: [
          '用公开数据做了两个云服务：AWS 上的 kumamoto-bus-ontime，和 Google Cloud 上的 fukuoka-warning-guide。',
          '开发了 kv-lab 和 trace-diff。前者计算 KV 缓存占用，带 Roofline 模型和 PagedAttention 模拟。后者在浏览器里对比两份 trace 和它们的关键路径。',
          '维护三个较小的实验：aegis-flow、prism-rag 和 sentinel-eval。每个都有 pytest 测试和在线演示，不足之处也写在本页。',
        ],
        ja: [
          '公開データを使うクラウドサービスを 2 つ開発しました。AWS の kumamoto-bus-ontime と、Google Cloud の fukuoka-warning-guide です。',
          'kv-lab と trace-diff を開発しました。kv-lab は KV キャッシュのメモリを計算し、ルーフラインモデルと PagedAttention のシミュレーションを備えています。trace-diff は 2 つのトレースとクリティカルパスをブラウザ内で比べます。',
          '小規模な検証用リポジトリ aegis-flow、prism-rag、sentinel-eval を管理しています。いずれも pytest のテストとブラウザで動くデモがあり、課題はこのページにまとめています。',
        ],
      },
    },
    {
      id: 'tokyo-gas',
      mark: 'TG',
      period: { en: 'Winter workshop', zh: '冬季工作坊', ja: '冬ワークショップ' },
      org: { en: 'Tokyo Gas', zh: '东京燃气', ja: '東京ガス株式会社' },
      role: { en: 'Member of Team F', zh: 'F 班成员', ja: 'F 班メンバー' },
      location: { en: 'Tokyo, Japan', zh: '日本 东京', ja: '東京都' },
      bullets: {
        en: ['Worked with Team F on the requirements, a web prototype and the final presentation.'],
        zh: ['和 F 班成员一起整理需求、制作网页原型，并完成最终汇报。'],
        ja: ['F 班で要件整理、Web プロトタイプの実装、最終発表を担当しました。'],
      },
    },
  ] as TimelineEntry[],
} as const;
