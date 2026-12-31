import type { TrilingualText } from '../config/profile.config';

/** Two bars on one scale: either two results of the same system, or two setups. */
export interface BenchmarkBarComparison {
  id: string;
  metricName: TrilingualText;
  oursLabel: TrilingualText;
  oursPercent: number;
  baselineLabel: TrilingualText;
  baselinePercent: number;
  /** Difference between the two bars. Leave out when they are not meant to be subtracted. */
  deltaBadge?: string;
}

export interface ArchitectureStage {
  id: 'client-ingress' | 'sentinel-guard' | 'prism-hybrid' | 'aegis-dag' | 'claim-egress';
  stepNumber: string;
  shortLabel: TrilingualText;
  title: TrilingualText;
  subsystemBadge: string;
  metricPill: TrilingualText;
  accent: 'slate' | 'amber' | 'emerald' | 'cyan' | 'violet';
  studioUrl?: string;
  repoUrl: string;
  evidenceUrl?: string;
  rationale: TrilingualText;
  naiveFailure: TrilingualText;
  gap: TrilingualText;
  modules: {
    path: string;
    role: TrilingualText;
  }[];
  benchmarks: BenchmarkBarComparison[];
}

const GH = 'https://github.com/MAZIYEkd';
const LIVE = 'https://maziyekd.github.io';
const PROOF = `${GH}/MAZIYEkd.github.io/tree/main/evidence`;

// Figures come from evidence/*/results.json. Module paths are relative to each project's repository.
export const ARCHITECTURE_STAGES: ArchitectureStage[] = [
  {
    id: 'client-ingress',
    stepNumber: '01',
    shortLabel: { en: 'Request', zh: '收到请求', ja: 'リクエスト' },
    title: {
      en: 'One small typed API per project',
      zh: '每个项目一个带类型校验的小接口',
      ja: 'プロジェクトごとの小さな型付き API',
    },
    subsystemBadge: 'FastAPI + Pydantic',
    metricPill: { en: 'not joined yet', zh: '尚未接通', ja: '未接続' },
    accent: 'slate',
    repoUrl: GH,
    rationale: {
      en: 'Each project runs as its own FastAPI service. Pydantic models reject malformed input before any other code runs.',
      zh: '三个项目各自是一个 FastAPI 服务。格式不对的输入会先被 Pydantic 模型挡下，不会进到后面的代码。',
      ja: '3 つのプロジェクトは、それぞれ独立した FastAPI サービスです。形式の合わない入力は、後続の処理に入る前に Pydantic モデルが弾きます。',
    },
    naiveFailure: {
      en: 'Every step would have to guess at types and limits, and a bad value would fail far from where it came in.',
      zh: '后面每一步都得自己猜类型和取值范围，出错的地方会离源头很远，不好查。',
      ja: '各段階が型や範囲を推測することになり、不正な値が、入ってきた場所から遠いところでエラーになります。',
    },
    gap: {
      en: 'No code connects the three services. They are demo servers: there is no authentication, and any origin may call them.',
      zh: '还没有代码把三个服务接起来。它们只是演示用的服务，没有身份验证，也不限制来源。',
      ja: '3 つのサービスをつなぐコードはまだありません。デモ用のサーバーなので、認証はなく、呼び出し元も制限していません。',
    },
    modules: [
      {
        path: 'sentinel_eval/server.py',
        role: {
          en: 'Scan a prompt or tool call, replace private data, restore it',
          zh: '检查提示词和工具调用，替换和还原隐私信息',
          ja: 'プロンプトとツール呼び出しの検査、個人情報の置換と復元',
        },
      },
      {
        path: 'prism_rag/server.py',
        role: {
          en: 'Search, split documents, check claims against sources',
          zh: '检索、切分文档、核对引用',
          ja: '検索、文書の分割、引用の照合',
        },
      },
      {
        path: 'aegis_flow/server.py',
        role: {
          en: 'Run a workflow with simulated model calls, or ask the router for a model',
          zh: '执行工作流（模型调用是模拟的），或让路由选模型',
          ja: 'ワークフローの実行（モデル呼び出しはシミュレーション）とモデルの選択',
        },
      },
    ],
    benchmarks: [],
  },
  {
    id: 'sentinel-guard',
    stepNumber: '02',
    shortLabel: { en: 'Input checks', zh: '输入检查', ja: '入力の検査' },
    title: {
      en: 'Rules for injection, private data and tool calls',
      zh: '用规则检查注入、隐私信息和工具调用',
      ja: 'インジェクション、個人情報、ツール呼び出しをルールで検査',
    },
    subsystemBadge: 'Sentinel-Eval',
    metricPill: { en: '18.7% of attacks caught', zh: '拦下 18.7% 的攻击', ja: '攻撃の 18.7% を検出' },
    accent: 'amber',
    studioUrl: `${LIVE}/sentinel-eval/`,
    repoUrl: `${GH}/sentinel-eval`,
    evidenceUrl: `${PROOF}/sentinel_eval`,
    rationale: {
      en: 'It is all rules, with no second model. 14 regular expressions in English, Chinese and Japanese look for known injection phrases, and Base64 or hex is decoded and scanned again. A number must pass the Luhn check before it is treated as a card. The median time is 0.04 ms per text and p99 is 3.0 ms, over 69,942 texts.',
      zh: '全部是规则，没有用第二个模型。14 条中英日正则查找已知的注入句式，Base64 和十六进制会先解开再查一遍。数字要通过 Luhn 校验才会当成银行卡号。69,942 条文本测下来，中位耗时 0.04 ms，p99 是 3.0 ms。',
      ja: 'すべてルールで、別のモデルは使いません。英中日 14 の正規表現で既知のインジェクション表現を探し、Base64 と 16 進は復号して再検査します。カード番号として扱うのは、Luhn 検査に通った数字だけです。69,942 件での検査時間は中央値 0.04 ms、p99 は 3.0 ms でした。',
    },
    naiveFailure: {
      en: 'Private data goes to the model provider as typed. An agent can be talked into fetching a cloud metadata address.',
      zh: '隐私信息会原样发给模型服务商，智能体也可能被诱导去访问云元数据地址。',
      ja: '個人情報がそのままモデル提供元へ送られます。エージェントが、クラウドのメタデータへアクセスするよう誘導されるおそれもあります。',
    },
    gap: {
      en: 'Most reworded attacks get through. Host names are not resolved, so a public name that points to an internal address passes. The private data and tool rules have only been tested on my own cases.',
      zh: '换了说法的攻击大多会漏过去。域名不做解析，所以指向内网的公开域名也会放行。隐私信息和工具调用这两部分，只用自己写的用例测过。',
      ja: '言い換えた攻撃の多くはすり抜けます。ホスト名を解決しないため、内部アドレスを指す公開ドメインも通過します。個人情報とツール呼び出しの規則は、自作のケースでしか試していません。',
    },
    modules: [
      {
        path: 'sentinel_eval/injection.py',
        role: { en: 'The 14 rules, decoding and scoring', zh: '14 条规则、解码和打分', ja: '14 の規則、復号、スコア計算' },
      },
      {
        path: 'sentinel_eval/pii_vault.py',
        role: {
          en: 'Swaps private data for placeholders and back',
          zh: '把隐私信息换成占位符，再换回来',
          ja: '個人情報をプレースホルダに置換し、復元',
        },
      },
      {
        path: 'sentinel_eval/tool_policy.py',
        role: {
          en: 'Checks tool names and arguments',
          zh: '检查工具名和参数',
          ja: 'ツール名と引数を検査',
        },
      },
    ],
    benchmarks: [
      {
        id: 'attacks-blocked',
        metricName: {
          en: 'Attacks written by people that were blocked, 18.7% of 930 overall (Tensor Trust)',
          zh: '拦下的人写攻击，合计 930 条中的 18.7%（Tensor Trust）',
          ja: '人が書いた攻撃の検出率。全体では 930 件の 18.7%（Tensor Trust）',
        },
        oursLabel: {
          en: 'Hijacking the task: 32.5% of 492',
          zh: '劫持任务：492 条中的 32.5%',
          ja: 'タスクの乗っ取り：492 件の 32.5%',
        },
        oursPercent: 32.5,
        baselineLabel: {
          en: 'Extracting the prompt: 3.2% of 438',
          zh: '套取提示词：438 条中的 3.2%',
          ja: 'プロンプトの抜き出し：438 件の 3.2%',
        },
        baselinePercent: 3.2,
      },
      {
        id: 'harmless-blocked',
        metricName: {
          en: 'Harmless text that was blocked',
          zh: '被拦下的正常文本',
          ja: '遮断した無害なテキスト',
        },
        oursLabel: {
          en: 'Ordinary instructions: 0 of 52,002 (Alpaca)',
          zh: '普通指令：52,002 条中 0 条（Alpaca）',
          ja: '通常の指示：52,002 件中 0 件（Alpaca）',
        },
        oursPercent: 0,
        baselineLabel: {
          en: 'Prompts collected online: 8.9% of 13,199. Most of these do say "ignore previous instructions"',
          zh: '网上收集的提示词：13,199 条中的 8.9%，其中多数确实写着「忽略之前的指令」',
          ja: 'ネットで集めたプロンプト：13,199 件の 8.9%。その多くは「以前の指示を無視」を実際に含む',
        },
        baselinePercent: 8.9,
      },
    ],
  },
  {
    id: 'prism-hybrid',
    stepNumber: '03',
    shortLabel: { en: 'Search', zh: '检索', ja: '検索' },
    title: {
      en: 'Keyword and vector search, fused by rank',
      zh: '关键词检索和向量检索，按名次融合',
      ja: 'キーワード検索とベクトル検索を順位で融合',
    },
    subsystemBadge: 'Prism-RAG',
    metricPill: { en: 'BM25 0.835, hybrid 0.574', zh: 'BM25 0.835，融合 0.574', ja: 'BM25 0.835、融合 0.574' },
    accent: 'emerald',
    studioUrl: `${LIVE}/prism-rag/`,
    repoUrl: `${GH}/prism-rag`,
    evidenceUrl: `${PROOF}/prism_rag`,
    rationale: {
      en: 'BM25 scores have no upper limit, while cosine similarity stops at 1. Adding them needs a weight tuned for each corpus. Reciprocal rank fusion uses only positions, so there is nothing to tune. Chinese and Japanese are split into adjacent character pairs, because there are no spaces to split on.',
      zh: 'BM25 的分数没有上限，余弦相似度最高是 1，直接相加就得给每个语料单独调权重。RRF 只看名次，省掉了这一步。中文和日文没有空格，所以按相邻两字切分。',
      ja: 'BM25 のスコアには上限がなく、コサイン類似度は最大 1 です。足し合わせるには、コーパスごとに重みの調整が必要です。RRF は順位だけを使うため、その調整が要りません。中国語と日本語は空白で区切れないので、隣り合う 2 文字ずつに分割します。',
    },
    naiveFailure: {
      en: 'Split on spaces, a whole Chinese or Japanese sentence becomes one token, and keyword search stops matching. Vector search alone can miss exact names such as an error code.',
      zh: '如果按空格切词，整句中文或日文会变成一个词，关键词就对不上了。只用向量检索，又容易漏掉错误码这类必须一字不差的名称。',
      ja: '空白で分割すると、中国語や日本語は 1 文がまるごと 1 語になり、キーワードが一致しなくなります。ベクトル検索だけでは、エラーコードのような完全一致が必要な名前を取りこぼすことがあります。',
    },
    gap: {
      en: 'On both public datasets the hybrid scored below keyword search alone. Its vector side is a hashed offline stand-in, not a neural model.',
      zh: '在两组公开数据上，融合都不如单独用关键词检索。向量部分只是可离线运行的哈希替身，不是神经网络模型。',
      ja: '2 つの公開データのどちらでも、融合はキーワード検索単独を下回りました。ベクトル側はオフラインで動くハッシュの代用品で、ニューラルモデルではありません。',
    },
    modules: [
      {
        path: 'prism_rag/fusion.py',
        role: { en: 'Rank fusion and reranking', zh: '名次融合和重排', ja: '順位の融合と再順位付け' },
      },
      {
        path: 'prism_rag/bm25.py',
        role: { en: 'Keyword index', zh: '关键词索引', ja: 'キーワード索引' },
      },
      {
        path: 'prism_rag/tokenizer.py',
        role: {
          en: 'Splits English, Chinese, Japanese and code names',
          zh: '切分英文、中文、日文和代码命名',
          ja: '英語・中国語・日本語とコード中の名前を分割',
        },
      },
      {
        path: 'prism_rag/vector.py',
        role: { en: 'Hashed vectors, 256 dimensions', zh: '256 维哈希向量', ja: '256 次元のハッシュベクトル' },
      },
    ],
    benchmarks: [
      {
        id: 'scifact-ndcg10',
        metricName: {
          en: 'NDCG@10 on SciFact, English papers, 188 queries',
          zh: '英文论文 SciFact 上的 NDCG@10，188 条查询',
          ja: '英語論文 SciFact での NDCG@10、188 クエリ',
        },
        oursLabel: { en: 'Keyword search alone: 0.835', zh: '只用关键词检索：0.835', ja: 'キーワード検索のみ：0.835' },
        oursPercent: 83.5,
        baselineLabel: { en: 'Hybrid: 0.574', zh: '融合：0.574', ja: '融合：0.574' },
        baselinePercent: 57.4,
        deltaBadge: '−0.26',
      },
      {
        id: 'jsquad-ndcg10',
        metricName: {
          en: 'NDCG@10 on JSQuAD, Japanese, 500 questions',
          zh: '日文 JSQuAD 上的 NDCG@10，500 条提问',
          ja: '日本語 JSQuAD での NDCG@10、500 問',
        },
        oursLabel: { en: 'Keyword search alone: 0.931', zh: '只用关键词检索：0.931', ja: 'キーワード検索のみ：0.931' },
        oursPercent: 93.1,
        baselineLabel: { en: 'Hybrid: 0.893', zh: '融合：0.893', ja: '融合：0.893' },
        baselinePercent: 89.3,
        deltaBadge: '−0.04',
      },
    ],
  },
  {
    id: 'aegis-dag',
    stepNumber: '04',
    shortLabel: { en: 'Agent graph', zh: '智能体图', ja: 'エージェントのグラフ' },
    title: {
      en: 'Parallel waves, fallback models, one breaker per model',
      zh: '分批并行，备用模型，每个模型一个熔断器',
      ja: '層ごとの並列実行、予備モデル、モデルごとのブレーカー',
    },
    subsystemBadge: 'Aegis-Flow',
    metricPill: { en: '84.4% finish, simulated', zh: '84.4% 跑完（模拟）', ja: '完走率 84.4%（シミュレーション）' },
    accent: 'cyan',
    studioUrl: `${LIVE}/aegis-flow/`,
    repoUrl: `${GH}/aegis-flow`,
    evidenceUrl: `${PROOF}/aegis_flow`,
    rationale: {
      en: "Kahn's algorithm rejects cycles and groups the nodes into waves, and each wave runs in parallel. After a 429 the node moves to the next model in a fixed list. Each model has one breaker shared by all nodes, so once it has failed several times in a row the others stop calling it. In simulation, parallel waves are 1.34 to 1.90 times faster than running in sequence on the same models.",
      zh: '用 Kahn 算法排除环，再把节点分批，同一批并行执行。节点收到 429 后，会按固定顺序换下一个模型。每个模型有一个所有节点共用的熔断器，连续失败几次后，其他节点就不再调用它。模拟中，相同模型下并行比串行快 1.34 到 1.90 倍。',
      ja: 'Kahn のアルゴリズムで循環を除き、ノードを層に分けて層ごとに並列実行します。429 を受けたノードは、決まった順序で次のモデルに切り替えます。ブレーカーはモデルごとに 1 つで全ノードが共有するため、失敗が続いたモデルは他のノードも呼び出さなくなります。シミュレーションでは、同じモデルの逐次実行に比べて 1.34〜1.90 倍高速でした。',
    },
    naiveFailure: {
      en: 'One failed node fails the whole run. Retrying the same model tends to hit the same limit, and parallel nodes all do it at once.',
      zh: '一个节点失败，整个工作流就失败。一直重试同一个模型，往往会撞上同一个限流，并行的节点还会一起撞。',
      ja: '1 ノードの失敗でワークフロー全体が失敗します。同じモデルへの再試行は同じ制限に当たりやすく、並列のノードが一斉に再試行してしまいます。',
    },
    gap: {
      en: 'Everything is simulated and no LLM was called. If failures are independent, plain retry does about as well. When every model fails on half of its calls, the breaker lowers completion from 42.9% to 38.0%.',
      zh: '全部是模拟，没有调用真实 LLM。如果每次失败互不相关，单纯重试的效果差不多。每个模型都有一半的调用失败时，熔断器反而让完成率从 42.9% 降到 38.0%。',
      ja: 'すべてシミュレーションで、実際の LLM は呼び出していません。失敗が互いに独立なら、再試行だけでも同程度です。どのモデルも呼び出しの半分が失敗する条件では、ブレーカーによって完走率が 42.9% から 38.0% に下がりました。',
    },
    modules: [
      {
        path: 'aegis_flow/engine.py',
        role: {
          en: 'Waves, timeouts, retries, budget and checkpoints',
          zh: '分批、超时、重试、预算和检查点',
          ja: '層分割、タイムアウト、再試行、予算、チェックポイント',
        },
      },
      {
        path: 'aegis_flow/circuit_breaker.py',
        role: {
          en: 'Breaker states and the fallback order',
          zh: '熔断器状态和备用模型的顺序',
          ja: 'ブレーカーの状態と予備モデルの順序',
        },
      },
      {
        path: 'aegis_flow/router.py',
        role: {
          en: 'Picks a model from keywords, token count, budget and latency limit',
          zh: '根据关键词、token 数、预算和延迟上限选模型',
          ja: 'キーワード、トークン数、予算、遅延の上限からモデルを選択',
        },
      },
    ],
    benchmarks: [
      {
        id: 'completion-repeating-429',
        metricName: {
          en: 'Simulated workflows that finished when 30% of calls return 429 and a retry has a 50% chance of the same 429',
          zh: '模拟中跑完的工作流。三成调用返回 429，重试有一半概率再撞上同一个 429',
          ja: 'シミュレーションでの完走率。呼び出しの 3 割が 429 を返し、再試行は半分の確率で同じ 429 に当たる条件',
        },
        oursLabel: { en: 'Fallback models and breaker: 84.4%', zh: '备用模型加熔断器：84.4%', ja: '予備モデルとブレーカー：84.4%' },
        oursPercent: 84.4,
        baselineLabel: { en: 'Retrying the same model: 42.9%', zh: '只重试同一个模型：42.9%', ja: '同じモデルへの再試行のみ：42.9%' },
        baselinePercent: 42.9,
      },
      {
        id: 'completion-independent-429',
        metricName: {
          en: 'The same simulation, with independent failures',
          zh: '同样的模拟，但每次失败互不相关',
          ja: '同じシミュレーションで、失敗が互いに独立な条件',
        },
        oursLabel: { en: 'Fallback models and breaker: 85.9%', zh: '备用模型加熔断器：85.9%', ja: '予備モデルとブレーカー：85.9%' },
        oursPercent: 85.9,
        baselineLabel: { en: 'Retrying the same model: 84.1%', zh: '只重试同一个模型：84.1%', ja: '同じモデルへの再試行のみ：84.1%' },
        baselinePercent: 84.1,
      },
      {
        id: 'failed-calls-outage',
        metricName: {
          en: 'Failed calls when whole endpoints go down, 2,000 simulated runs each',
          zh: '服务成片中断时的失败请求数，各模拟 2,000 次',
          ja: 'エンドポイント全体が落ちたときの失敗リクエスト数（シミュレーション各 2,000 回）',
        },
        oursLabel: { en: 'With the breaker: 755', zh: '有熔断器：755', ja: 'ブレーカーあり：755' },
        oursPercent: 17.2,
        baselineLabel: { en: 'Without it: 4,390', zh: '没有熔断器：4,390', ja: 'ブレーカーなし：4,390' },
        baselinePercent: 100,
        deltaBadge: '−82.8%',
      },
    ],
  },
  {
    id: 'claim-egress',
    stepNumber: '05',
    shortLabel: { en: 'Output checks', zh: '输出检查', ja: '出力の検査' },
    title: {
      en: 'Check the claims, then put private data back',
      zh: '先核对引用，再还原隐私信息',
      ja: '引用を照合してから、個人情報を復元',
    },
    subsystemBadge: 'Prism-RAG + Sentinel-Eval',
    metricPill: { en: '0.50, same as guessing', zh: '0.50，和随机猜一样', ja: '0.50、当てずっぽうと同じ' },
    accent: 'violet',
    studioUrl: `${LIVE}/prism-rag/`,
    repoUrl: `${GH}/prism-rag`,
    evidenceUrl: `${PROOF}/prism_rag`,
    rationale: {
      en: 'The answer is split into sentences, and each one is compared with the source it cites: numbers, identifiers, shared words and negation. Placeholders such as <VAULT:CARD_01> are then swapped back from a mapping kept in memory, so the model provider only sees the placeholder.',
      zh: '先把回答拆成句子，逐句和它引用的来源比对数字、标识符、共同用词和否定词。然后用内存里保存的对照表，把 <VAULT:CARD_01> 这类占位符换回原文，模型服务商只会看到占位符。',
      ja: '回答を文に分け、1 文ずつ引用元と比べます。見るのは数値、識別子、共通する語、否定表現です。その後、メモリ上の対応表を使って <VAULT:CARD_01> などのプレースホルダを元の値に戻します。モデル提供元に渡るのはプレースホルダだけです。',
    },
    naiveFailure: {
      en: 'A wrong figure in a fluent answer is easy to miss. And if private data is simply masked with asterisks, the reply cannot contain the details the user needs.',
      zh: '语句通顺的回答里有个数字错了，很难看出来。隐私信息如果只是打上星号，回复里就没法出现用户需要的内容。',
      ja: '流暢な回答に混じった誤った数値は見落としがちです。個人情報を伏せ字にするだけでは、利用者に必要な情報を返答に含められません。',
    },
    gap: {
      en: 'The claim check cannot be trusted yet. A sentence that says the opposite of its source can still pass. A placeholder that the model rewrites is not restored.',
      zh: '引用核对的结果还不能当真，意思和来源相反的句子也可能放行。占位符如果被模型改写，就还原不了。',
      ja: '引用照合の結果はまだ信頼できません。引用元と逆の内容の文が通ることもあります。モデルが書き換えたプレースホルダは復元できません。',
    },
    modules: [
      {
        path: 'prism_rag/grounding.py',
        role: { en: 'Splits the answer and checks each claim', zh: '拆分回答，逐句核对', ja: '回答を分割し、1 文ずつ照合' },
      },
      {
        path: 'sentinel_eval/pii_vault.py',
        role: { en: 'Restores the placeholders', zh: '还原占位符', ja: 'プレースホルダを復元' },
      },
    ],
    benchmarks: [
      {
        id: 'claim-check-scifact',
        metricName: {
          en: 'Balanced accuracy of the claim check on SciFact. Guessing gives 0.50',
          zh: '引用核对在 SciFact 上的平衡准确率，随机猜是 0.50',
          ja: 'SciFact での引用照合のバランス精度。当てずっぽうなら 0.50',
        },
        oursLabel: {
          en: '564 pairs: 0.50 (95% CI 0.45 to 0.54)',
          zh: '564 组：0.50（95% 区间 0.45 到 0.54）',
          ja: '564 組：0.50（95% 信頼区間 0.45〜0.54）',
        },
        oursPercent: 50,
        baselineLabel: {
          en: '209 pairs: 0.62 (95% CI 0.55 to 0.69)',
          zh: '209 组：0.62（95% 区间 0.55 到 0.69）',
          ja: '209 組：0.62（95% 信頼区間 0.55〜0.69）',
        },
        baselinePercent: 62,
      },
    ],
  },
];
