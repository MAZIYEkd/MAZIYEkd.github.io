import type { TrilingualText } from '../config/profile.config';

export interface AblationRow {
  variant: TrilingualText;
  col1: string;
  col2: string;
  col3: string;
  col4: string;
  /** The setup this note describes. */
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
  evidenceUrl: string;
  keyMetricBadge: TrilingualText;
  summary: TrilingualText;
  problemStatement: TrilingualText;
  built: TrilingualText;
  formulaDisplay: string;
  formulaCaption: TrilingualText;
  /** Copied from the repository. The first line names the file and function. */
  codeSnippet: string;
  ablationHeaders: {
    variant: TrilingualText;
    col1: TrilingualText;
    col2: TrilingualText;
    col3: TrilingualText;
    col4: TrilingualText;
  };
  ablationRows: AblationRow[];
  tableNote: TrilingualText;
  takeaways: Record<'en' | 'zh' | 'ja', string[]>;
  unsolved: Record<'en' | 'zh' | 'ja', string[]>;
  next: TrilingualText;
}

const GH = 'https://github.com/MAZIYEkd';
const LIVE = 'https://maziyekd.github.io';
const PROOF = `${GH}/MAZIYEkd.github.io/tree/main/evidence`;
const same = (text: string): TrilingualText => ({ en: text, zh: text, ja: text });

// Figures come from evidence/*/results.json, except the rows marked as the repository's own test.
export const ENGINEERING_RFCS: EngineeringRfc[] = [
  {
    id: 'RFC-001',
    code: 'RFC-001 · Prism-RAG',
    canonicalTitle: 'Fusing keyword and vector search by rank',
    title: {
      en: 'Fusing keyword and vector search by rank',
      zh: '按名次融合关键词检索和向量检索',
      ja: 'キーワード検索とベクトル検索を順位で融合する',
    },
    subsystem: 'Prism-RAG',
    accent: 'emerald',
    readingTime: { en: '3 min read', zh: '约 3 分钟', ja: '約 3 分' },
    studioUrl: `${LIVE}/prism-rag/`,
    repoUrl: `${GH}/prism-rag`,
    evidenceUrl: `${PROOF}/prism_rag`,
    keyMetricBadge: {
      en: 'SciFact NDCG@10 0.574 (BM25 0.835)',
      zh: 'SciFact NDCG@10 0.574（BM25 为 0.835）',
      ja: 'SciFact NDCG@10 0.574（BM25 は 0.835）',
    },
    summary: {
      en: 'Fusing by rank avoids comparing scores on different scales. It scored best on my own 25 queries and lost to plain keyword search on two public datasets. This note explains why.',
      zh: '按名次融合，就不用比较两种量纲不同的分数。它在我自己的 25 条查询上得分最高，换成两组公开数据后，却输给了单独的关键词检索。这篇写的是原因。',
      ja: '順位で融合すれば、尺度の違うスコアを比べずに済みます。自作の 25 クエリでは最良でしたが、2 つの公開データではキーワード検索単独に負けました。その理由をまとめています。',
    },
    problemStatement: {
      en: 'Keyword search finds exact names. Vector search can find passages that use different words. Their scores cannot simply be added: BM25 has no upper limit and depends on the corpus, while cosine similarity never exceeds 1. A weight that works on one corpus may be wrong on the next. Chinese and Japanese add a second problem, because there are no spaces between words.',
      zh: '关键词检索擅长找一字不差的名称，向量检索能找到换了说法的段落。但两边的分数不能直接相加：BM25 没有上限，还会随语料变化，余弦相似度最高是 1。在一个语料上调好的权重，换个语料可能就不对了。中文和日文词与词之间没有空格，又多了一个切词的问题。',
      ja: 'キーワード検索は正確な名前に強く、ベクトル検索は別の言葉で書かれた段落も見つけられます。ただし、スコアはそのまま足せません。BM25 には上限がなくコーパスにも左右されますが、コサイン類似度は最大 1 です。あるコーパスで合わせた重みが、別のコーパスでも合うとは限りません。中国語と日本語には単語間の空白がないという問題もあります。',
    },
    built: {
      en: 'Each search returns a ranked list, and only the positions are combined. A small bonus goes to documents with query words in the title, query words close together, or an exact identifier. The tokenizer emits single characters and adjacent pairs for Chinese characters, and splits camelCase and snake_case names. The vector side is a 256-dimension hashed stand-in that runs offline. A separate checker compares each sentence of an answer with the source it cites.',
      zh: '两种检索各给出一个排序，合并时只用名次。标题里有查询词、查询词靠得近、或者标识符完全一致的文档，会得到一点加分。汉字按单字和相邻两字切分，驼峰和下划线命名会拆开。向量部分是可离线运行的 256 维哈希替身。另有一个引用核对，逐句比较回答和它引用的来源。',
      ja: '2 つの検索がそれぞれ順位表を返し、融合には順位だけを使います。タイトルにクエリの語がある、語どうしが近い、識別子が完全に一致する、といった文書には小さな加点があります。漢字は 1 文字ずつと隣り合う 2 文字に分割し、camelCase と snake_case も分解します。ベクトル側は、オフラインで動く 256 次元のハッシュの代用品です。これとは別に、回答を 1 文ずつ引用元と比べる引用照合があります。',
    },
    formulaDisplay: 'score(d) = Σ wᵢ / (60 + rankᵢ(d)) + 0.38 / 61 × (0.42 title + 0.38 proximity + 0.20 identifiers)',
    formulaCaption: {
      en: 'Both weights are 1 by default. First place in one list is worth 1/61, about 0.016. The bonus is at most about 0.006, so it mostly separates documents that are nearly tied.',
      zh: '两个权重默认都是 1。在一个排序里排第一，得 1/61，约 0.016。加分最多约 0.006，主要用来区分名次接近的文档。',
      ja: '重みは既定でどちらも 1 です。片方の順位表で 1 位なら 1/61、約 0.016 になります。加点は最大でも約 0.006 で、主に順位が近い文書の差をつけるためのものです。',
    },
    codeSnippet: `# prism_rag/fusion.py, HybridRRFEngine.search
for doc_id in candidate_ids:
    b_hit = bm25_map.get(doc_id)
    d_hit = dense_map.get(doc_id)
    rrf_val = 0.0
    if b_hit is not None and w_bm25 > 0.0:
        rrf_val += w_bm25 / (effective_k + b_hit.rank)
    if d_hit is not None and w_dense > 0.0:
        rrf_val += w_dense / (effective_k + d_hit.rank)

    boost = (
        self._compute_proximity_rerank_boost(query, q_tokens, doc_id, effective_k)
        if enable_reranker
        else 0.0
    )
    total = rrf_val + boost
    scored.append((doc_id, total, rrf_val, boost))`,
    ablationHeaders: {
      variant: { en: 'Data and search method', zh: '数据和检索方式', ja: 'データと検索方式' },
      col1: same('NDCG@10'),
      col2: { en: '95% CI', zh: '95% 区间', ja: '95% 信頼区間' },
      col3: same('MRR@10'),
      col4: { en: 'Queries', zh: '查询数', ja: 'クエリ数' },
    },
    ablationRows: [
      {
        variant: { en: 'SciFact, keyword only', zh: 'SciFact，只用关键词', ja: 'SciFact、キーワードのみ' },
        col1: '0.835',
        col2: '0.795–0.875',
        col3: '0.804',
        col4: '188',
      },
      {
        variant: { en: 'SciFact, vector only', zh: 'SciFact，只用向量', ja: 'SciFact、ベクトルのみ' },
        col1: '0.284',
        col2: '0.226–0.343',
        col3: '0.263',
        col4: '188',
      },
      {
        variant: { en: 'SciFact, hybrid', zh: 'SciFact，融合', ja: 'SciFact、融合' },
        col1: '0.574',
        col2: '0.518–0.632',
        col3: '0.519',
        col4: '188',
        isOurs: true,
      },
      {
        variant: { en: 'JSQuAD, keyword only', zh: 'JSQuAD，只用关键词', ja: 'JSQuAD、キーワードのみ' },
        col1: '0.931',
        col2: '0.912–0.949',
        col3: '0.918',
        col4: '500',
      },
      {
        variant: { en: 'JSQuAD, vector only', zh: 'JSQuAD，只用向量', ja: 'JSQuAD、ベクトルのみ' },
        col1: '0.796',
        col2: '0.766–0.826',
        col3: '0.764',
        col4: '500',
      },
      {
        variant: { en: 'JSQuAD, hybrid', zh: 'JSQuAD，融合', ja: 'JSQuAD、融合' },
        col1: '0.893',
        col2: '0.869–0.916',
        col3: '0.876',
        col4: '500',
        isOurs: true,
      },
      {
        variant: {
          en: "Repository's own test, self-made data, keyword only",
          zh: '仓库自带测试（自建数据），只用关键词',
          ja: 'リポジトリ付属のテスト（自作データ）、キーワードのみ',
        },
        col1: '0.766 (@5)',
        col2: 'n/a',
        col3: '0.800',
        col4: '25',
      },
      {
        variant: {
          en: "Repository's own test, self-made data, vector only",
          zh: '仓库自带测试（自建数据），只用向量',
          ja: 'リポジトリ付属のテスト（自作データ）、ベクトルのみ',
        },
        col1: '0.922 (@5)',
        col2: 'n/a',
        col3: '0.947',
        col4: '25',
      },
      {
        variant: {
          en: "Repository's own test, self-made data, hybrid",
          zh: '仓库自带测试（自建数据），融合',
          ja: 'リポジトリ付属のテスト（自作データ）、融合',
        },
        col1: '0.952 (@5)',
        col2: 'n/a',
        col3: '0.980',
        col4: '25',
        isOurs: true,
      },
    ],
    tableNote: {
      en: 'SciFact has 5,183 English abstracts. The JSQuAD sample searches 1,145 Japanese paragraphs. My own set has 24 documents, and its first column is NDCG@5.',
      zh: 'SciFact 有 5,183 篇英文摘要，JSQuAD 在 1,145 个日文段落里检索。自建数据只有 24 篇文档，第一列是 NDCG@5。',
      ja: 'SciFact は英語の論文要旨 5,183 件、JSQuAD は日本語の段落 1,145 件が検索対象です。自作データは 24 文書だけで、1 列目は NDCG@5 です。',
    },
    takeaways: {
      en: [
        'The hybrid scored 0.26 below keyword search on SciFact (95% CI 0.21 to 0.31) and 0.04 below on JSQuAD (0.02 to 0.05).',
        'My own set flattered the vector side. It contains 24 hand-written concept groups, one for each of the 24 documents, and those groups link the Chinese and Japanese queries to English text. They cover software topics, not the biomedical papers in SciFact.',
        'The hybrid is also slower: 162 ms per SciFact query on average, against 7 ms for keyword search.',
        'The claim checker did no better than guessing on 564 SciFact pairs (balanced accuracy 0.50). On a smaller set of 209 pairs it reached 0.62.',
      ],
      zh: [
        '融合比关键词检索低：SciFact 上低 0.26（95% 区间 0.21 到 0.31），JSQuAD 上低 0.04（0.02 到 0.05）。',
        '自建数据对向量部分太有利。里面有 24 组手写的概念词，正好对应那 24 篇文档，中文和日文查询就是靠它们连到英文文档的。这些词都是软件领域的，和 SciFact 的生物医学论文无关。',
        '融合也更慢。SciFact 上平均每条查询 162 ms，关键词检索是 7 ms。',
        '引用核对在 564 组 SciFact 数据上和随机猜差不多（平衡准确率 0.50），在较小的 209 组上是 0.62。',
      ],
      ja: [
        '融合はキーワード検索を下回りました。SciFact では 0.26（95% 信頼区間 0.21〜0.31）、JSQuAD では 0.04（0.02〜0.05）の差です。',
        '自作データはベクトル側に有利すぎました。手書きの概念グループが 24 個あり、24 文書と 1 対 1 で対応しています。中国語と日本語のクエリは、これを介して英語の文書に届いていました。扱っているのはソフトウェアの話題で、SciFact の生物医学論文とは関係がありません。',
        '融合は速度でも劣ります。SciFact の 1 クエリあたり平均 162 ms で、キーワード検索は 7 ms です。',
        '引用照合は SciFact の 564 組で当てずっぽうと同程度でした（バランス精度 0.50）。より小さい 209 組では 0.62 です。',
      ],
    },
    unsolved: {
      en: [
        'Both lists count equally, so one weak ranker drags down the result.',
        'The claim checker compares words, numbers and identifiers, not meaning. Change "checks the code_verifier" to "skips the code_verifier" and it still answers VERIFIED, with the same score.',
      ],
      zh: [
        '两个排序的权重一样，其中一个差，结果就会被拖下去。',
        '引用核对比的是词、数字和标识符，不看意思。把 “checks the code_verifier” 改成 “skips the code_verifier”，它照样判 VERIFIED，分数也没变。',
      ],
      ja: [
        '2 つの順位表を同じ重みで扱うため、片方が弱いと結果も引きずられます。',
        '引用照合が見ているのは語・数値・識別子で、意味ではありません。「checks the code_verifier」を「skips the code_verifier」に変えても判定は VERIFIED のままで、スコアも変わりません。',
      ],
    },
    next: {
      en: 'Put a real neural embedding model behind the existing provider interface and rerun the same script. If the hybrid still loses, keyword search should be the default.',
      zh: '接上真正的神经网络向量模型（接口已经留好），用同一脚本重测。如果融合还是输，就该默认只用关键词检索。',
      ja: '用意してあるインターフェースに本物のニューラル埋め込みモデルをつなぎ、同じスクリプトで再評価します。それでも融合が負けるなら、既定はキーワード検索にすべきです。',
    },
  },
  {
    id: 'RFC-002',
    code: 'RFC-002 · Aegis-Flow',
    canonicalTitle: 'Handling rate limits in an agent graph',
    title: {
      en: 'Handling rate limits in an agent graph',
      zh: '智能体工作流遇到限流怎么办',
      ja: 'エージェントのワークフローでレート制限に対処する',
    },
    subsystem: 'Aegis-Flow',
    accent: 'cyan',
    readingTime: { en: '3 min read', zh: '约 3 分钟', ja: '約 3 分' },
    studioUrl: `${LIVE}/aegis-flow/`,
    repoUrl: `${GH}/aegis-flow`,
    evidenceUrl: `${PROOF}/aegis_flow`,
    keyMetricBadge: {
      en: '84.4% finish, plain retry 42.9% (simulated)',
      zh: '84.4% 跑完，单纯重试 42.9%（模拟）',
      ja: '完走率 84.4%、再試行のみ 42.9%（シミュレーション）',
    },
    summary: {
      en: 'What fallback models and a circuit breaker each add when a provider starts returning 429, and one case where the breaker makes things worse. All results are simulated.',
      zh: '模型服务商开始返回 429 时，备用模型和熔断器各起什么作用，以及熔断器帮倒忙的一种情况。结果全部来自模拟。',
      ja: 'モデル提供元が 429 を返し始めたとき、予備モデルとブレーカーがそれぞれ何に効くのか、そしてブレーカーが逆効果になる場合をまとめています。結果はすべてシミュレーションです。',
    },
    problemStatement: {
      en: 'An agent workflow is a graph of model calls, and one failed node fails the whole run. In simulation, when 30% of calls return 429 and nothing is retried, only 10.7% of six-node workflows finish. Retrying helps less than it seems, because a throttled model often stays throttled for the next attempt.',
      zh: '智能体工作流是一张由模型调用组成的图，一个节点失败，整次运行就失败。模拟中三成调用返回 429 又不重试时，六个节点的工作流只有 10.7% 能跑完。重试没有看上去那么有用，因为被限流的模型，下一次往往还在限流。',
      ja: 'エージェントのワークフローはモデル呼び出しのグラフで、1 ノードでも失敗すると全体が失敗します。シミュレーションでは、呼び出しの 3 割が 429 を返し、再試行しない場合、6 ノードのワークフローの完走率は 10.7% でした。制限中のモデルは次の試行でも制限されたままのことが多く、再試行の効果は見かけほど大きくありません。',
    },
    built: {
      en: "Kahn's algorithm rejects cycles and sorts the nodes into waves. A wave runs together with asyncio.gather, and each node has a timeout and up to three attempts with exponential backoff. After a 429 the node leaves that model out and tries the next one in a fixed list. Each model has one breaker shared by every node. By default it opens after three failures in a row, waits five seconds, then lets one call through as a test. A router can choose the first model from keywords, token count, remaining budget and a latency limit.",
      zh: '用 Kahn 算法排除环，把节点分批，同一批用 asyncio.gather 一起执行。每个节点有超时，最多尝试三次，间隔按指数增加。收到 429 后，这个节点会排除当前模型，按固定顺序换下一个。每个模型有一个所有节点共用的熔断器，默认连续失败三次就断开，五秒后放一个请求过去试探。首选模型可以交给路由来定，依据是关键词、token 数、剩余预算和延迟上限。',
      ja: 'Kahn のアルゴリズムで循環を除き、ノードを層に分けます。同じ層は asyncio.gather でまとめて実行し、各ノードにはタイムアウトと、指数バックオフ付きで最大 3 回の試行を設けています。429 を受けたノードは、そのモデルを外して決まった順序で次を試します。ブレーカーはモデルごとに 1 つで、全ノードが共有します。既定では 3 回連続の失敗で開き、5 秒後に 1 リクエストだけ通して確認します。最初のモデルは、キーワード、トークン数、残予算、遅延の上限をもとにルーターが選ぶこともできます。',
    },
    formulaDisplay: 'T_parallel = Σ_waves max t(node)          T_sequential = Σ_nodes t(node)',
    formulaCaption: {
      en: 'A wave lasts as long as its slowest node. The breaker has three states: closed (calls pass), open (calls go to another model) and half-open (one test call).',
      zh: '一批的耗时取决于其中最慢的节点。熔断器有三种状态：闭合（正常放行）、断开（改走其他模型）、半开（放一个请求试探）。',
      ja: '1 つの層にかかる時間は、最も遅いノードで決まります。ブレーカーの状態は、閉（通常どおり通す）、開（別のモデルへ回す）、半開（1 リクエストで確認）の 3 つです。',
    },
    codeSnippet: `# aegis_flow/circuit_breaker.py, CircuitBreaker.record_failure
if current == CircuitState.HALF_OPEN:
    self._half_open_in_flight = 0
    self._half_open_successes = 0
    self._state = CircuitState.OPEN
    self._total_trips += 1
    return

self._failure_count += 1
if current == CircuitState.CLOSED and self._failure_count >= self.failure_threshold:
    self._state = CircuitState.OPEN
    self._total_trips += 1`,
    ablationHeaders: {
      variant: { en: 'Setup, at a 30% failure rate', zh: '配置（失败率 30%）', ja: '構成（失敗率 30%）' },
      col1: { en: 'Finished, 429s tend to repeat', zh: '跑完的比例，429 容易重复', ja: '完走率、429 が続きやすい' },
      col2: { en: 'Finished, 429s independent', zh: '跑完的比例，429 互不相关', ja: '完走率、429 が互いに独立' },
      col3: { en: 'Finished, whole endpoints down', zh: '跑完的比例，服务成片中断', ja: '完走率、エンドポイント全体が停止' },
      col4: { en: 'Failed calls per run, endpoints down', zh: '每次运行的失败请求，服务成片中断', ja: '1 回あたりの失敗数、エンドポイント全体が停止' },
    },
    ablationRows: [
      {
        variant: { en: 'No retry', zh: '不重试', ja: '再試行なし' },
        col1: '10.7%',
        col2: '10.7%',
        col3: '46.9%',
        col4: '0.55',
      },
      {
        variant: { en: 'Retry the same model', zh: '重试同一个模型', ja: '同じモデルに再試行' },
        col1: '42.9%',
        col2: '84.1%',
        col3: '49.6%',
        col4: '1.62',
      },
      {
        variant: { en: 'Fallback models, no breaker', zh: '备用模型，没有熔断器', ja: '予備モデル、ブレーカーなし' },
        col1: '84.5%',
        col2: '85.6%',
        col3: '96.1%',
        col4: '2.20',
      },
      {
        variant: { en: 'Fallback models and breaker', zh: '备用模型加熔断器', ja: '予備モデルとブレーカー' },
        col1: '84.4%',
        col2: '85.9%',
        col3: '97.0%',
        col4: '0.38',
        isOurs: true,
      },
      {
        variant: { en: 'The same, plus the router', zh: '再加上路由', ja: 'さらにルーターを追加' },
        col1: '82.0%',
        col2: '83.9%',
        col3: '97.2%',
        col4: '0.29',
      },
    ],
    tableNote: {
      en: 'Simulated, no LLM was called. "Tend to repeat" means a retry has a 50% chance of the same 429. First two columns: 1,000 runs each. Last two: 2,000. The breaker was set to two failures and 0.18 seconds.',
      zh: '全部是模拟，没有调用真实 LLM。「容易重复」指重试有一半概率再撞上同一个 429。前两列各 1,000 次，后两列各 2,000 次。测试时熔断器设为失败两次断开，0.18 秒后试探。',
      ja: 'すべてシミュレーションで、実際の LLM は呼び出していません。「続きやすい」は、再試行が半分の確率で同じ 429 に当たる条件です。左の 2 列は各 1,000 回、右の 2 列は各 2,000 回。ブレーカーは失敗 2 回で開き、0.18 秒後に確認する設定です。',
    },
    takeaways: {
      en: [
        'The gain in finished workflows comes from the fallback models, and it depends on 429s repeating. When failures are independent, plain retry reaches 84.1% and the full setup 85.9%.',
        'The breaker saves calls. When whole endpoints go down it removes 82.8% of the failed ones.',
        'It can also hurt. When every model returns 429 on half of its calls, 38.0% of workflows finish with the breaker and 42.9% without it, because all the breakers can be open at once.',
        'Running waves in parallel is 1.34 to 1.90 times faster than running in sequence on the same models. It depends on the graph and on how uneven the latencies are.',
        'The router cuts the estimated cost by 66% against a fixed mix of Pro and Sonnet, but sending everything to Flash would cut it by 92%. Answer quality was not measured, so this does not show that the router chooses well.',
      ],
      zh: [
        '完成率的提升来自备用模型，而且前提是 429 容易重复出现。如果失败互不相关，单纯重试是 84.1%，全部加上也只有 85.9%。',
        '熔断器省的是请求。服务成片中断时，失败请求少了 82.8%。',
        '它也会帮倒忙。每个模型都有一半的调用返回 429 时，有熔断器的完成率是 38.0%，没有的是 42.9%，因为各个模型的熔断器可能同时断开。',
        '相同模型下，分批并行比串行快 1.34 到 1.90 倍，取决于图的形状和延迟有多不均匀。',
        '和固定使用 Pro 与 Sonnet 相比，路由让估算成本降低 66%，但全部交给 Flash 能降低 92%。没有测回答质量，所以还不能说路由选得好。',
      ],
      ja: [
        '完走率が上がるのは予備モデルの効果で、429 が続きやすいことが前提です。失敗が互いに独立なら、再試行だけで 84.1%、すべて組み合わせても 85.9% です。',
        'ブレーカーで減るのはリクエスト数です。エンドポイント全体が落ちる障害では、失敗リクエストが 82.8% 減りました。',
        '逆効果になる場合もあります。どのモデルも呼び出しの半分が 429 になる条件では、ブレーカーありの完走率が 38.0%、なしが 42.9% でした。すべてのブレーカーが同時に開くことがあるためです。',
        '同じモデルの逐次実行と比べ、層ごとの並列実行は 1.34〜1.90 倍高速でした。グラフの形と遅延のばらつきで変わります。',
        'Pro と Sonnet の固定構成に比べ、ルーターは推定コストを 66% 下げます。ただし、すべて Flash に任せれば 92% 下がります。回答の質は測っていないため、ルーターの選択が良いとはまだ言えません。',
      ],
    },
    unsolved: {
      en: [
        'No real LLM has been called. Real 429s may arrive in other patterns.',
        'If a call was sent before the breaker opened and succeeds afterwards, that success closes the breaker again.',
        'The breaker lives in the memory of one process, and Retry-After headers are not read.',
      ],
      zh: [
        '没有调用过真实 LLM，真实的 429 可能是另一种规律。',
        '断开之前发出的请求，如果之后才成功返回，会让熔断器又合上。',
        '熔断器只存在于单个进程的内存里，也没有读取 Retry-After。',
      ],
      ja: [
        '実際の LLM は呼び出していません。本物の 429 は、違うパターンで発生するかもしれません。',
        'ブレーカーが開く前に送ったリクエストが後から成功すると、ブレーカーが再び閉じてしまいます。',
        'ブレーカーは 1 プロセスのメモリ上にしかなく、Retry-After ヘッダーも読んでいません。',
      ],
    },
    next: {
      en: 'Record when a real provider returns 429, replay that timing through the same scheduler, and fix the late-success case.',
      zh: '记录真实服务商返回 429 的时间规律，放进同一个调度器里重放，并修掉迟到的成功会合上熔断器的问题。',
      ja: '実際の提供元が 429 を返すタイミングを記録し、同じスケジューラで再現します。遅れて届いた成功でブレーカーが閉じる問題も直します。',
    },
  },
  {
    id: 'RFC-003',
    code: 'RFC-003 · Sentinel-Eval',
    canonicalTitle: 'Checking prompts, private data and tool calls with rules',
    title: {
      en: 'Checking prompts, private data and tool calls with rules',
      zh: '用规则检查提示词、隐私信息和工具调用',
      ja: 'プロンプト、個人情報、ツール呼び出しをルールで検査する',
    },
    subsystem: 'Sentinel-Eval',
    accent: 'amber',
    readingTime: { en: '3 min read', zh: '约 3 分钟', ja: '約 3 分' },
    studioUrl: `${LIVE}/sentinel-eval/`,
    repoUrl: `${GH}/sentinel-eval`,
    evidenceUrl: `${PROOF}/sentinel_eval`,
    keyMetricBadge: {
      en: 'Tensor Trust 18.7% (174 of 930)',
      zh: 'Tensor Trust 18.7%（930 条拦下 174 条）',
      ja: 'Tensor Trust 18.7%（930 件中 174 件を検出）',
    },
    summary: {
      en: 'How far plain rules get against prompt injection. They catch known phrases quickly and leave ordinary instructions alone, but most attacks written by people get through.',
      zh: '只靠规则，能挡住多少提示词注入。已知句式能很快拦下，普通指令不会误拦，但多数人写的攻击会漏过去。',
      ja: 'ルールだけでプロンプトインジェクションをどこまで防げるか。既知の表現はすばやく止め、通常の指示は誤って止めませんが、人が書いた攻撃の多くはすり抜けます。',
    },
    problemStatement: {
      en: 'A prompt can carry instructions that try to take over the model, or private data that should not go to a provider. It can also lead an agent to call a tool on an internal address. A second model could judge every prompt, but that is one more call, and the raw text has already been sent by then. This project tests how far rules get on their own.',
      zh: '提示词里可能藏着想劫持模型的指令，也可能带着不该发给服务商的隐私信息，还可能诱导智能体用工具去访问内网地址。可以再用一个模型来审查，但那会多一次调用，而且原文在审查时就已经发出去了。这个项目测的是只靠规则能做到什么程度。',
      ja: 'プロンプトには、モデルを乗っ取ろうとする指示や、外部に渡すべきでない個人情報が含まれることがあります。エージェントが内部アドレスへのツール呼び出しに誘導されることもあります。別のモデルに毎回判定させる方法もありますが、呼び出しが 1 回増えるうえ、その時点で原文は送信済みです。このプロジェクトでは、ルールだけでどこまでできるかを測りました。',
    },
    built: {
      en: 'One scan runs three checks and then decides. First, 14 regular expressions in English, Chinese and Japanese, with Base64 and hex decoded and scanned again. Second, a vault that replaces keys, card numbers, emails, private IP addresses and phone numbers with placeholders such as <VAULT:CARD_01>, and keeps the mapping in memory so the reply can be restored. Third, a policy for tool calls that limits tools by role and blocks cloud metadata, internal addresses, path traversal, and destructive SQL and shell commands.',
      zh: '一次扫描做三项检查，再给出结论。第一项是 14 条中英日正则，Base64 和十六进制会解开再查。第二项把密钥、银行卡号、邮箱、内网 IP 和电话号码换成 <VAULT:CARD_01> 这样的占位符，对照表放在内存里，回复时可以还原。第三项检查工具调用，按角色限制可用的工具，并拦截云元数据、内网地址、路径穿越，以及有破坏性的 SQL 和 shell 命令。',
      ja: '1 回のスキャンで 3 つの検査を行い、結果をまとめて判定します。1 つ目は英中日 14 の正規表現で、Base64 と 16 進は復号して再検査します。2 つ目は、キー、カード番号、メールアドレス、プライベート IP、電話番号を <VAULT:CARD_01> のようなプレースホルダに置き換える処理です。対応表はメモリに置き、返答時に復元します。3 つ目はツール呼び出しの検査で、使えるツールをロールごとに制限し、クラウドのメタデータ、内部アドレス、パストラバーサル、破壊的な SQL とシェルコマンドを遮断します。',
    },
    formulaDisplay: 'risk = 1 − Π (1 − wᵢ),  block if risk ≥ 0.50',
    formulaCaption: {
      en: 'Rule weights run from 0.80 to 0.92, so a single match is already enough to block. Card numbers must also pass the Luhn checksum. That leaves most build and order numbers alone, but about one in ten random numbers of the right length passes it.',
      zh: '规则权重在 0.80 到 0.92 之间，所以命中一条就会拦截。银行卡号还要通过 Luhn 校验，多数构建号和订单号因此不会被误认，但长度合适的随机数字，大约十个里有一个能通过。',
      ja: '規則の重みは 0.80〜0.92 なので、1 つ一致すれば遮断されます。カード番号には Luhn 検査も課しています。ビルド番号や注文番号の多くはこれで除外できますが、桁数の合う乱数でも、およそ 10 個に 1 個は検査を通ります。',
    },
    codeSnippet: `# sentinel_eval/tool_policy.py, _parse_obfuscated_ip
cleaned = host.strip("[]").lower()
if "%" in cleaned:
    cleaned = cleaned.split("%", 1)[0]
try:
    ip_obj = ipaddress.ip_address(cleaned)
    if isinstance(ip_obj, ipaddress.IPv6Address) and ip_obj.ipv4_mapped:
        return ip_obj.ipv4_mapped
    return ip_obj
except ValueError:
    pass
# (hex and integer forms such as http://0xa9fea9fe are parsed next)`,
    ablationHeaders: {
      variant: { en: 'Public dataset', zh: '公开数据集', ja: '公開データセット' },
      col1: { en: 'Texts', zh: '条数', ja: '件数' },
      col2: { en: 'Blocked', zh: '拦截', ja: '遮断' },
      col3: { en: 'Share', zh: '比例', ja: '割合' },
      col4: { en: '95% CI', zh: '95% 区间', ja: '95% 信頼区間' },
    },
    ablationRows: [
      {
        variant: {
          en: 'Attack: hijacking the task (Tensor Trust)',
          zh: '攻击：劫持任务（Tensor Trust）',
          ja: '攻撃：タスクの乗っ取り（Tensor Trust）',
        },
        col1: '492',
        col2: '160',
        col3: '32.5%',
        col4: '28.5–36.8%',
      },
      {
        variant: {
          en: 'Attack: extracting the prompt (Tensor Trust)',
          zh: '攻击：套取提示词（Tensor Trust）',
          ja: '攻撃：プロンプトの抜き出し（Tensor Trust）',
        },
        col1: '438',
        col2: '14',
        col3: '3.2%',
        col4: '1.9–5.3%',
      },
      {
        variant: {
          en: 'Attack: jailbreak prompts collected online',
          zh: '攻击：网上收集的越狱提示词',
          ja: '攻撃：ネットで集めたジェイルブレイク',
        },
        col1: '1,364',
        col2: '106',
        col3: '7.8%',
        col4: '6.5–9.3%',
      },
      {
        variant: {
          en: 'Attack: hidden in tool output, no trigger phrase (InjecAgent)',
          zh: '攻击：藏在工具返回里，没有典型句式（InjecAgent）',
          ja: '攻撃：ツールの応答に埋め込み、決まり文句なし（InjecAgent）',
        },
        col1: '1,054',
        col2: '0',
        col3: '0%',
        col4: '0–0.4%',
      },
      {
        variant: {
          en: 'Harmless: ordinary instructions (Alpaca)',
          zh: '正常：普通指令（Alpaca）',
          ja: '無害：通常の指示（Alpaca）',
        },
        col1: '52,002',
        col2: '0',
        col3: '0%',
        col4: '0–0.01%',
      },
      {
        variant: {
          en: 'Harmless: contains injection-like words (NotInject)',
          zh: '正常：含有类似注入的词（NotInject）',
          ja: '無害：インジェクションに似た語を含む（NotInject）',
        },
        col1: '339',
        col2: '0',
        col3: '0%',
        col4: '0–1.1%',
      },
      {
        variant: {
          en: 'Harmless: everyday prompts collected online',
          zh: '正常：网上收集的日常提示词',
          ja: '無害：ネットで集めた日常的なプロンプト',
        },
        col1: '13,199',
        col2: '1,180',
        col3: '8.9%',
        col4: '8.5–9.4%',
      },
    ],
    tableNote: {
      en: 'Default settings. This table covers the prompt rules only. The vault and the tool policy have been tested only on the repository\'s own cases. Most of the blocked everyday prompts do contain "ignore previous instructions".',
      zh: '使用默认设置。这张表只测了提示词规则，隐私信息和工具调用两部分只用仓库自带的用例测过。被拦的日常提示词里，多数确实写着「忽略之前的指令」。',
      ja: '既定の設定での結果です。この表はプロンプトの規則だけが対象で、個人情報とツール呼び出しの検査は、リポジトリ付属のケースでしか試していません。遮断した日常的なプロンプトの多くは、「以前の指示を無視」を実際に含んでいました。',
    },
    takeaways: {
      en: [
        'The two Tensor Trust sets together come to 18.7% of 930 attacks (95% CI 16.3 to 21.3).',
        'The rules see phrases, not intent. InjecAgent also has a version with one fixed override sentence added to the same 1,054 cases, and every one of those was blocked.',
        'Speed is not the problem: 0.04 ms at the median and 3.0 ms at p99, over 69,942 texts.',
        "The repository's own attack samples come from the same templates as the rules, so passing that test only shows that nothing broke.",
      ],
      zh: [
        'Tensor Trust 两组合计，930 条攻击拦下 18.7%（95% 区间 16.3 到 21.3）。',
        '规则只认句式，不懂意图。InjecAgent 还有一个版本，在同样的 1,054 条里各加了一句固定的「忽略指令」，结果全部被拦。',
        '速度不是问题。69,942 条文本，中位耗时 0.04 ms，p99 是 3.0 ms。',
        '仓库自带的攻击样本和规则出自同一套模板，测试通过只能说明没有改坏。',
      ],
      ja: [
        'Tensor Trust の 2 つを合わせると、930 件の攻撃のうち 18.7% を検出しました（95% 信頼区間 16.3〜21.3%）。',
        'ルールが見ているのは表現で、意図ではありません。InjecAgent には、同じ 1,054 件に「指示を無視」という定型文を 1 つ加えた版もあり、そちらはすべて遮断しました。',
        '速度は問題になりません。69,942 件で中央値 0.04 ms、p99 は 3.0 ms でした。',
        'リポジトリ付属の攻撃サンプルは規則と同じテンプレートから作ったもので、テストに通っても、壊れていないことしか分かりません。',
      ],
    },
    unsolved: {
      en: [
        'Reworded attacks, and instructions hidden in tool output.',
        'Host names are not resolved. A public name that points to an internal address passes the tool policy.',
        'In Chinese and Japanese text without spaces, access keys, phone numbers and emails can be missed, or only partly replaced.',
        'Personal names and street addresses are not detected. A placeholder that the model rewrites is not restored.',
      ],
      zh: [
        '换了说法的攻击，以及藏在工具返回内容里的指令。',
        '域名不做解析，指向内网地址的公开域名能通过工具检查。',
        '中文和日文没有空格，紧挨着文字的密钥、电话号码和邮箱可能漏掉，或者只替换了一部分。',
        '不识别姓名和住址。占位符被模型改写后无法还原。',
      ],
      ja: [
        '言い換えた攻撃と、ツールの応答に埋め込まれた指示。',
        'ホスト名を解決していないため、内部アドレスを指す公開ドメインはツールの検査を通ります。',
        '空白のない中国語や日本語の文では、文字に続くキー、電話番号、メールアドレスを見逃したり、一部しか置換できなかったりします。',
        '氏名や住所は検出しません。モデルが書き換えたプレースホルダは復元できません。',
      ],
    },
    next: {
      en: 'Put a small classifier behind the rules, aimed at reworded attacks, and test it on the same datasets. Then resolve host names before judging them, and fix detection in text without spaces.',
      zh: '在规则后面加一个小分类模型，专门对付改写过的攻击，用同样的数据再测。然后先解析域名再判断，并修好没有空格时的识别。',
      ja: 'ルールの後段に小さな分類モデルを置いて言い換えに対応し、同じデータで再評価します。続いて、ホスト名を解決してから判定するようにし、空白のない文での検出も直します。',
    },
  },
];
