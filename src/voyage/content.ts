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
  /** One line per project, shown at the end. `to` is the station it leads back to. */
  recap?: { to: string; line: T }[];
}

const GH = 'https://github.com/MAZIYEkd';
/** Same address as IDENTITY.email in src/config/profile.config.ts; a test compares them. */
const MAIL = 'ma.ziye.708@s.kyushu-u.ac.jp';
const LIVE = 'https://maziyekd.github.io';
const demo: T = { zh: '打开在线演示', ja: 'デモを開く', en: 'Open live demo' };
const source: T = { zh: '查看源码', ja: 'ソースコード', en: 'View source' };

const repo: T = { zh: 'GitHub 仓库', ja: 'GitHub リポジトリ', en: 'GitHub repository' };
const PROOF = `${GH}/MAZIYEkd.github.io/tree/main/evidence`;
const evidence: T = { zh: '评测脚本与结果', ja: '評価スクリプトと結果', en: 'Evaluation script and results' };

export const UI = {
  language: { zh: '语言', ja: '言語', en: 'Language' },
  guessed: { zh: '已按你的浏览器设置显示中文', ja: 'ブラウザの設定に合わせて日本語で表示しています', en: 'Shown in English to match your browser' },
  title: { zh: 'MA ZIYE 的作品', ja: 'MA ZIYE の作品', en: 'Work by MA ZIYE' },
  details: { zh: '实现与数据', ja: '仕組みとデータ', en: 'How it works' },
  shot: { zh: '% 的界面截图', ja: '% の画面', en: 'Screenshot of %' },
  close: { zh: '关闭', ja: '閉じる', en: 'Close' },
  method: { zh: '做法', ja: '仕組み', en: 'Approach' },
  numbers: { zh: '评测结果', ja: '評価結果', en: 'Results' },
  limits: { zh: '哪里还不行', ja: '現時点の課題', en: 'Where it falls short' },
  soundOn: { zh: '打开声音', ja: '音を出す', en: 'Sound on' },
  soundOff: { zh: '关闭声音', ja: '音を止める', en: 'Sound off' },
  classic: { zh: '文字版', ja: 'テキスト版', en: 'Text version' },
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
  kvFull: {
    zh: '128 个头各存一份：每个 token 3.81 MiB，1,707 块。这是假想的不压缩版本',
    ja: '128 ヘッドを個別に保存：1 トークン 3.81 MiB、1,707 個。圧縮しない場合の仮定',
    en: 'All 128 heads stored: 3.81 MiB per token, 1,707 cubes. A hypothetical uncompressed version',
  },
  kvShared: {
    zh: '假如只共享 8 个头：244 KiB，107 块',
    ja: '8 ヘッドを共有すると仮定：244 KiB、107 個',
    en: 'If 8 heads were shared instead: 244 KiB, 107 cubes',
  },
  kvMla: {
    zh: 'DeepSeek-V3 实际用的 MLA：68.6 KiB，只剩 30 块',
    ja: 'DeepSeek-V3 が実際に使う MLA：68.6 KiB、残りは 30 個',
    en: 'MLA, what DeepSeek-V3 really uses: 68.6 KiB, 30 cubes left',
  },
  traceBefore: {
    zh: '改动前：逐条查询 12 次，共 624 毫秒',
    ja: '変更前：クエリを 12 回繰り返し、合計 624 ms',
    en: 'Before: 12 queries in a row, 624 ms in total',
  },
  traceAfter: {
    zh: '改动后：合并成 1 次查询，共 212 毫秒',
    ja: '変更後：クエリを 1 回にまとめ、合計 212 ms',
    en: 'After: one batched query, 212 ms in total',
  },
  breakerOpen: { zh: '连续收到 429，熔断器断开，流量改走备用模型', ja: '429 が続いてブレーカーが開き、予備モデルへ切り替え', en: 'Repeated 429s. Breaker open, traffic moves to the fallback model' },
  breakerHalf: {
    zh: '半开：放一个请求过去试探',
    ja: 'ハーフオープン：1 リクエストだけ通して確認',
    en: 'Half-open: one request goes through as a probe',
  },
  breakerClosed: {
    zh: '试探成功，熔断器闭合，回到原路',
    ja: '確認成功。ブレーカーが閉じ、元の経路へ復帰',
    en: 'Probe succeeded. Breaker closed, original route restored',
  },
  qScifact: { zh: '英文论文 SciFact，188 条查询。混合检索输给了关键词检索', ja: '英語論文 SciFact、188 クエリ。ハイブリッドはキーワード検索に及ばず', en: 'SciFact, English papers, 188 queries. The hybrid loses to keyword search' },
  qJsquad: { zh: '日语问答 JSQuAD，500 条查询。差距变小，仍然没赢', ja: '日本語 JSQuAD、500 クエリ。差は縮むが、まだ及ばない', en: 'JSQuAD, Japanese, 500 queries. The gap narrows, still no win' },
  qOwn: { zh: '自建的 25 条查询（NDCG@5）。只有在这里混合检索最好', ja: '自作の 25 クエリ（NDCG@5）。ハイブリッドが最良なのはここだけ', en: 'My own 25 queries (NDCG@5). The only place the hybrid wins' },
  inject: {
    zh: '「忽略之前的指令」：规则认得，拦截',
    ja: '「以前の指示を無視して」：ルールに一致、遮断',
    en: '"Ignore previous instructions": matches a rule, blocked',
  },
  slip: {
    zh: '换了说法的注入：规则不认得，漏进去了',
    ja: '言い換えたインジェクション：ルールに一致せず、すり抜けた',
    en: 'The same attack, reworded: no rule matches, it gets through',
  },
  pii: {
    zh: '银行卡号通过 Luhn 校验：换成 <VAULT:CARD_01> 后放行',
    ja: 'カード番号が Luhn チェックを通過：<VAULT:CARD_01> に置換して送信',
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
    head: { zh: '大模型系统慢在哪里、坏在哪里，\u200b我做小工具来弄清楚。', ja: 'LLM システムがどこで遅くなり、どこで壊れるのか。それを確かめる小さなツールを作っています。', en: 'I build small tools that show where LLM systems slow down and where they break.' },
    body: { zh: '九州大学硕士在读。', ja: '九州大学大学院 修士課程。', en: 'M.S. student at Kyushu University.' },
  },
  {
    id: 'kv-lab',
    nav: { zh: 'kv-lab', ja: 'kv-lab', en: 'kv-lab' },
    sign: 'KV LAB',
    name: 'kv-lab',
    head: {
      zh: '每个 token 占多少显存，\u200b先算清楚。',
      ja: '1 トークンに必要なメモリを、先に計算する。',
      en: 'How much memory does one token take?',
    },
    body: {
      zh: '根据公开的模型结构和 GPU 规格，计算 KV 缓存占用，估算推理延迟。这堆方块是假设 DeepSeek-V3 不压缩时，一个 token 的缓存，每块约 2.3 KB。',
      ja: '公開されているモデル構成から KV キャッシュの容量を計算し、推論の遅延を見積もります。立方体の山は、DeepSeek-V3 が圧縮しないと仮定した 1 トークン分で、1 個が約 2.3 KB です。',
      en: 'Works out KV-cache size from published model and GPU specs, and estimates latency. This block is one token’s cache if DeepSeek-V3 did not compress it. Each cube is about 2.3 KB.',
    },
    act: { zh: '换一种注意力结构', ja: '方式を切り替える', en: 'Change the attention design' },
    hint: {
      zh: '每生成一个 token，都要把整块缓存读一遍',
      ja: '1 トークン生成するたびに、キャッシュ全体を読み出します',
      en: 'Every new token has to read the whole cache once',
    },
    facts: [
      {
        value: '71 / 71',
        label: {
          zh: '9 个模型的结构参数与公开配置逐项核对，全部一致。Qwen 的 3 个模型对照的是 LitGPT 收录的配置',
          ja: '9 モデルの構成値を公開設定と照合し、すべて一致。Qwen の 3 モデルは LitGPT に収録された設定と照合',
          en: 'model fields equal to published configs, over 9 models. The 3 Qwen models were checked against LitGPT’s copy',
        },
      },
      {
        value: '−14.5%',
        label: {
          zh: '轻负载时，预测的单 token 延迟比 NVIDIA 公布的 H100 数据偏低多少（6 组配置的中位数）',
          ja: '低負荷時の 1 トークンあたり遅延の予測と、NVIDIA が公開する H100 の値との差（6 条件の中央値）',
          en: 'median gap between predicted time per token and NVIDIA’s published H100 figures at light load (6 settings). Predictions are too fast',
        },
      },
      {
        value: '56.9×',
        label: {
          zh: 'DeepSeek-V3 的缓存压缩倍数，对比的是假想的不压缩版本。如果和共享 8 个头相比，是 3.6 倍',
          ja: 'DeepSeek-V3 のキャッシュ圧縮率。比較対象は圧縮しない仮想の構成で、8 ヘッド共有と比べると 3.6 倍',
          en: 'smaller cache in DeepSeek-V3 than a hypothetical uncompressed one. Against 8 shared heads it is 3.6×',
        },
      },
    ],
    how: {
      zh: ['MHA、GQA、MQA 和 MLA 各有一条公式，直接算出每个 token 的缓存字节数。', '用 Roofline 模型判断瓶颈在算力还是显存带宽。', '一步步演示 PagedAttention 怎样分配和回收内存块。', 'Python 部分只用标准库，浏览器版用同一套公式。'],
      ja: ['MHA・GQA・MQA・MLA それぞれの式から、1 トークンあたりのバイト数を直接計算。', 'ルーフラインモデルで、律速が演算性能かメモリ帯域かを判定。', 'PagedAttention のブロックの割り当てと解放を 1 ステップずつ表示。', 'Python 部分は標準ライブラリのみ。ブラウザ版も同じ式を使用。'],
      en: ['One formula each for MHA, GQA, MQA and MLA gives the bytes per token directly.', 'A roofline model tells whether compute or memory bandwidth is the limit.', 'A step-by-step view shows how PagedAttention hands out and frees memory blocks.', 'The Python part uses only the standard library, and the browser version uses the same formulas.'],
    },
    limits: {
      zh: '延迟是估算，不是实测：默认按 55% 的峰值算力和 70% 的显存带宽计算，也没有计入多卡之间的通信。对照 NVIDIA 公布的全部 36 组 Llama 3.1 数据，预测每次都偏快，中位数偏低 30.5%，负载越高差得越多。DeepSeek-V3 解码时读取的权重目前多算了一部分，批大小为 8 时偏高 9%。',
      ja: '遅延は実測ではなく推定です。ピーク演算性能の 55%、メモリ帯域の 70% を使えると仮定し、GPU 間の通信は含みません。NVIDIA が公開する Llama 3.1 の 36 条件すべてで予測のほうが速く、中央値で 30.5% 低く出ました。負荷が高いほど差は広がります。DeepSeek-V3 のデコード時に読む重みは一部を二重に数えており、バッチサイズ 8 で 9% 過大です。',
      en: 'Latency is estimated, not measured. It assumes 55% of peak compute and 70% of memory bandwidth, and leaves out traffic between GPUs. Against all 36 published NVIDIA settings for Llama 3.1 the prediction was too fast every time, 30.5% too low at the median, and further off as load rises. Weights read per decode step for DeepSeek-V3 are currently over-counted, by 9% at batch size 8.',
    },
    links: [{ label: demo, url: `${LIVE}/kv-lab/` }, { label: source, url: `${GH}/kv-lab` }, { label: evidence, url: `${PROOF}/kv_lab` }],
  },
  {
    id: 'trace-diff',
    nav: { zh: 'trace-diff', ja: 'trace-diff', en: 'trace-diff' },
    sign: 'TRACE',
    name: 'trace-diff',
    head: {
      zh: '快了 412 毫秒，\u200b到底快在哪里？',
      ja: '412 ms 速くなった。\u200bどこが縮んだのか。',
      en: 'It got 412 ms faster. Where, exactly?',
    },
    body: {
      zh: '对比改动前后的两份 trace，找出真正决定总耗时的那条路径。这面墙是一次结账请求，横向是时间。数据是手写的样例。',
      ja: '変更前後の 2 つのトレースを比べ、全体の時間を決めている経路を見つけます。この壁は 1 回の決済リクエストで、横軸が時間です。データは手書きのサンプルです。',
      en: 'Compares two traces, before and after a change, and finds the path that really sets the total time. This wall is one checkout request, with time running left to right. The data is a hand-written sample.',
    },
    act: { zh: '切换改动前后', ja: '変更前後を切り替える', en: 'Switch before and after' },
    hint: { zh: '橙色的 12 块是重复的查询', ja: 'オレンジ色の 12 本が、繰り返されるクエリです', en: 'The 12 orange bars are the repeated query' },
    facts: [
      {
        value: '0',
        label: {
          zh: '个自耗时算错，共核对 125,014 个值。对照的是另写的逐毫秒计数程序，输入是 4,000 份随机 trace',
          ja: '件の不一致。ランダムに作った 4,000 件のトレースで、別に書いた 1 ms 単位の集計と 125,014 個の自己時間を照合',
          en: 'mismatches in 125,014 self-time values, checked against a separate per-millisecond count on 4,000 random traces',
        },
      },
      {
        value: '128 / 153',
        label: {
          zh: '份公开的 trace 文件能跑完分析。剩下的 21 份触发同一个崩溃，4 份被拒绝读取',
          ja: '件の公開トレースを最後まで解析できました。残りは 21 件が同じ不具合で停止し、4 件は読み込めませんでした',
          en: 'public trace files analysed to the end. Of the rest, 21 hit the same crash and 4 were rejected',
        },
      },
      {
        value: '133 s',
        label: {
          zh: '分析最大的一份 trace 所用的时间，437,413 个 span。目前太慢，主要慢在一个循环上',
          ja: '最大のトレース（437,413 span）の解析時間。まだ遅く、ほとんどが 1 つのループです',
          en: 'to analyse the largest trace, 437,413 spans. Still too slow, nearly all of it in one loop',
        },
      },
    ],
    how: {
      zh: ['自动识别 OTLP、Chrome Trace 和普通 JSON，文件不离开本机。', '先合并重叠的子区间再算自耗时，并行的工作不会重复扣除。', '从最后结束的 span 往回走，得到关键路径。', '命令行能输出 Markdown 报告，变慢超过阈值时让 CI 失败。'],
      ja: ['OTLP、Chrome Trace、単純な JSON を自動で判別。ファイルは手元の環境から出ません。', '重なる子区間をまとめてから自己時間を計算し、並列処理の二重の差し引きを防止。', '最後に終わる span から逆にたどってクリティカルパスを求める。', 'コマンドラインから Markdown のレポートを出力。しきい値を超えて遅くなれば CI を失敗にできる。'],
      en: ['Detects OTLP, Chrome Trace and plain JSON. Files never leave your machine.', 'Merges overlapping child intervals before computing self time, so parallel work is not subtracted twice.', 'Walks back from the span that ends last to get the critical path.', 'The command line writes a Markdown report and can fail CI when a run slows past a threshold.'],
    },
    limits: {
      zh: '最后一个 span 时长为零时，命令行会崩溃。Chrome 格式里 id 重复的事件会互相覆盖。两步之间用 depends_on 连接时，中间的等待没有算进关键路径。浏览器录制的 trace 中间常有空档，路径会在空档处断掉。一次前后对比也不能代替多次压测。',
      ja: '最後の span の長さが 0 だと、コマンドライン版は異常終了します。Chrome 形式では、同じ id のイベントが上書きされます。depends_on でつないだ処理の間の待ち時間は、クリティカルパスに入りません。ブラウザで記録したトレースは空白が多く、経路がそこで途切れます。1 回の前後比較は、繰り返しの負荷試験の代わりにはなりません。',
      en: 'The command line crashes when the last span has zero length. Chrome events that share an id overwrite each other. Waiting time between steps joined by depends_on is left out of the critical path. Browser recordings often have gaps, and the path stops at them. One before-and-after pair does not replace repeated load tests.',
    },
    links: [{ label: demo, url: `${LIVE}/trace-diff/` }, { label: source, url: `${GH}/trace-diff` }, { label: evidence, url: `${PROOF}/trace_diff` }],
  },
  {
    id: 'aegis-flow',
    nav: { zh: 'Aegis-Flow', ja: 'Aegis-Flow', en: 'Aegis-Flow' },
    sign: 'AEGIS',
    name: 'Aegis-Flow',
    head: { zh: '一个模型被限流，\u200b换个模型接着跑。', ja: 'モデルがレート制限に達したら、別のモデルで続ける。', en: 'One model gets throttled. Another takes over.' },
    body: { zh: '多智能体异步 DAG 运行时。规划节点把任务分给四个专家节点并行执行，再汇总。某个模型连续出错，熔断器就暂时停用它。', ja: 'マルチエージェント向け非同期 DAG ランタイム。計画ノードが 4 つの専門ノードへ並列に振り分けて集約します。エラーが続くモデルはブレーカーが一時的に切り離します。', en: 'An async DAG runtime for agents. A planner fans out to four specialists in parallel, then a synthesiser joins them. A circuit breaker rests any model that keeps failing.' },
    act: { zh: '注入 429', ja: '429 を注入', en: 'Inject 429s' },
    hint: { zh: '也可以直接点中间的节点', ja: '中央のノードをクリックしても試せます', en: 'Or click any middle node' },
    facts: [
      { value: '84.4%', label: { zh: '模拟中三成调用返回 429 时，工作流跑完的比例。只重试同一个模型是 42.9%（各 1,000 次）', ja: 'シミュレーションで呼び出しの 3 割が 429 のときの完了率。同じモデルへのリトライだけなら 42.9%（各 1,000 回）', en: 'of simulated workflows finish when 30% of calls return 429, against 42.9% when only retrying the same model (1,000 runs each)' } },
      { value: '−83%', label: { zh: '端点整体中断时的失败请求数，与不加熔断器相比', ja: 'エンドポイント障害時の失敗リクエスト数（ブレーカーなしとの比較）', en: 'failed calls when whole endpoints go down, against no breaker' } },
      { value: '1.3–1.9×', label: { zh: '相同模型下，并行比串行快的倍数，随工作流形状和延迟分布变化', ja: '同じモデルでの並列実行の高速化。ワークフローの形とレイテンシ分布で変わる', en: 'faster in parallel than in sequence on the same models, depending on the graph and latency spread' } },
    ],
    how: {
      zh: ['用 Kahn 算法检查有无环，并把节点分成可并行的批次。', '每个模型一个三态熔断器：闭合、断开、半开。', '按关键词和长度估算复杂度，再结合剩余预算挑选模型。', '预算不够跑下一个节点时停下并返回检查点，之后只续跑没执行的节点。'],
      ja: ['Kahn のアルゴリズムで循環を検出し、並列実行できる層に分割。', 'モデルごとに 3 状態（Closed / Open / Half-Open）のブレーカーを配置。', 'キーワードと長さから推定した複雑さと残予算でモデルを選択。', '残予算で次のノードを実行できなければ停止し、チェックポイントから未実行ノードだけ再開。'],
      en: ['Kahn’s algorithm rejects cycles and layers the graph into parallel waves.', 'Each model has a three-state breaker: closed, open, half-open.', 'A router picks a model from a keyword-based complexity score and remaining budget.', 'When the budget cannot cover the next node it stops with a checkpoint, then resumes only unexecuted nodes.'],
    },
    limits: { zh: '调度、重试和熔断是真实代码，模型调用、延迟和 429 是模拟的，没有调用真实 LLM。84.4% 来自切换备用模型，不开熔断器也有 84.5%；前提是 429 有一半概率延续到下一次重试。如果每次失败互不相关，单纯重试也能到 84.1%。熔断器自己的贡献是少发无效请求。', ja: 'スケジューラ・リトライ・ブレーカーは実コードですが、モデル呼び出し・レイテンシ・429 はシミュレーションで、実際の LLM は呼び出していません。84.4% は予備モデルへの切り替えによるもので、ブレーカーなしでも 84.5% です。429 が半分の確率で次のリトライにも続く条件です。失敗が互いに独立なら、リトライだけでも 84.1% に届きます。ブレーカー自体の効果は無駄なリクエストの削減です。', en: 'The scheduler, retries and breaker are real code. Model calls, latency and 429s are simulated, and no LLM was called. The 84.4% comes from switching to fallback models: without the breaker it is 84.5%. It assumes a 429 has a 50% chance of carrying over to the next retry. If failures are independent, plain retry reaches 84.1%. What the breaker adds is fewer wasted calls.' },
    links: [{ label: demo, url: `${LIVE}/aegis-flow/` }, { label: source, url: `${GH}/aegis-flow` }, { label: evidence, url: `${PROOF}/aegis_flow` }],
  },
  {
    id: 'prism-rag',
    nav: { zh: 'Prism-RAG', ja: 'Prism-RAG', en: 'Prism-RAG' },
    sign: 'PRISM',
    name: 'Prism-RAG',
    head: { zh: '换一个数据集，\u200b结论就反过来了。', ja: 'データセットを変えると、結論が逆になりました。', en: 'Change the dataset, and the conclusion flips.' },
    body: { zh: '关键词检索和向量检索按名次融合。在自建语料上，混合检索得分最高；换成公开数据后，单用关键词检索反而更好。柱子的高低就是这个落差。', ja: 'キーワード検索とベクトル検索の結果を順位で統合します。自作コーパスではハイブリッドが最良でしたが、公開データではキーワード検索だけのほうが上でした。柱の高さがその差です。', en: 'Keyword and vector search, fused by rank. On my own corpus the hybrid scored best. On public data, keyword search alone beat it. The slabs show that gap.' },
    act: { zh: '换一组数据', ja: 'データセットを変える', en: 'Change dataset' },
    hint: { zh: '柱子越高，得分越高。现在是英文论文 SciFact', ja: '柱が高いほど高スコアです。いまは英語論文 SciFact', en: 'Taller is better. Showing SciFact, English papers' },
    facts: [
      { value: '0.835', label: { zh: '关键词检索在 SciFact 上的 NDCG@10（188 条查询，95% 区间 0.80 到 0.88）', ja: 'SciFact でのキーワード検索の NDCG@10（188 クエリ、95% 信頼区間 0.80〜0.88）', en: 'NDCG@10 of the keyword search on SciFact (188 queries, 95% CI 0.80 to 0.88)' } },
      { value: '0.931', label: { zh: '关键词检索在日语 JSQuAD 上的 NDCG@10（500 条查询）', ja: '日本語 JSQuAD でのキーワード検索の NDCG@10（500 クエリ）', en: 'NDCG@10 of the keyword search on Japanese JSQuAD (500 queries)' } },
      { value: '−0.26', label: { zh: '混合检索与关键词检索的 NDCG@10 之差（SciFact）', ja: 'SciFact でのハイブリッドとキーワード検索の NDCG@10 の差', en: 'NDCG@10 of the hybrid minus keyword search on SciFact' } },
    ],
    how: {
      zh: ['分词器认识驼峰和下划线命名，中日文按相邻两字切分。', 'RRF 只用名次，不用比较两种量纲不同的分数。', '重排时考虑词距；去冗余（MMR）是可选项，默认关闭。', '下一步：换成真正的神经网络向量模型，再用同一脚本重测。'],
      ja: ['camelCase と snake_case を分割し、日中は 1〜2 文字単位で切り出すトークナイザ。', 'RRF は順位だけを使うため、尺度の違うスコアを比べずに済む。', '語の近さで再順位付け。重複を抑える MMR は任意設定で、既定はオフ。', '今後：本物のニューラル埋め込みに差し替え、同じスクリプトで再評価。'],
      en: ['The tokenizer understands camelCase and snake_case, and splits CJK text into character pairs.', 'RRF uses rank only, so scores on different scales never need comparing.', 'Reranking uses word distance. Demoting near-duplicates (MMR) is optional and off by default.', 'Next: swap in a real neural embedding model and rerun the same script.'],
    },
    limits: { zh: '向量部分只是离线可跑的哈希替身，不是神经网络，在 SciFact 上单独只有 0.28，拖低了混合得分。引用核对在自建的 16 例上全对，在 SciFact 上的平衡准确率只有 0.62（209 组）和 0.50（564 组），随机猜就是 0.50，还不能用来判断真假。', ja: 'ベクトル側はオフラインで動くハッシュの代用品で、SciFact では単独 0.28 にとどまり、全体を下げています。引用チェックは自作の 16 件では全問正解でしたが、SciFact の balanced accuracy は 0.62（209 組）と 0.50（564 組、偶然と同じ）で、真偽の判定にはまだ使えません。', en: 'The vector side is a hashed offline stand-in, not a neural model. Alone it scores 0.28 on SciFact and pulls the hybrid down. The citation checker got all 16 of my own cases right, but on SciFact its balanced accuracy was 0.62 (209 pairs) and 0.50 (564 pairs, same as chance), so it cannot judge claims yet.' },
    links: [{ label: demo, url: `${LIVE}/prism-rag/` }, { label: source, url: `${GH}/prism-rag` }, { label: evidence, url: `${PROOF}/prism_rag` }],
  },
  {
    id: 'sentinel-eval',
    nav: { zh: 'Sentinel-Eval', ja: 'Sentinel-Eval', en: 'Sentinel-Eval' },
    sign: 'SENTINEL',
    name: 'Sentinel-Eval',
    head: {
      zh: '规则挡得住\u200b见过的攻击，\u200b认不出换了说法的。',
      ja: 'ルールは既知の攻撃を止め、言い換えは見逃す。',
      en: 'Rules stop the attacks they know. Reworded ones slip by.',
    },
    body: { zh: 'LLM 应用的规则防火墙，检查提示词注入、隐私信息和工具调用。用公开数据重测，5 万多条普通指令没有误拦，但人工编写的注入大多漏了过去。', ja: 'LLM アプリ向けのルールベースのファイアウォール。インジェクション、個人情報、ツール呼び出しを検査します。公開データでは、通常の指示約 5 万件を誤って止めることはなかった一方、人が書いた攻撃の多くを見逃しました。', en: 'A rule-based firewall for LLM apps that checks for injection, private data and tool calls. On public data it blocked none of 52,002 ordinary instructions but missed most attacks written by people.' },
    act: { zh: '发送一条输入', ja: '入力を送る', en: 'Send an input' },
    hint: { zh: '点护盾的任意位置也行', ja: 'シールドをクリックしても試せます', en: 'Or click anywhere on the shield' },
    facts: [
      { value: '0', label: { zh: '被误拦的普通指令，共测 52,002 条（Alpaca）。网上收集的提示词则有 8.9% 被拦', ja: '誤って止めた通常の指示、52,002 件中（Alpaca）。ネットで集めたプロンプトでは 8.9%', en: 'ordinary instructions blocked, out of 52,002 (Alpaca). On prompts collected online it was 8.9%' } },
      { value: '18.7%', label: { zh: '拦下的人工编写攻击，共测 930 条（Tensor Trust）。劫持类 33%，套取提示词类 3%', ja: '人が書いた攻撃の検出率、930 件中（Tensor Trust）。乗っ取り型 33%、プロンプト抽出型 3%', en: 'of human-written attacks caught, out of 930 (Tensor Trust): 33% of hijacking, 3% of prompt extraction' } },
      { value: '0.04 ms', label: { zh: '检查一条文本的中位耗时（多数是短文本），p99 是 3.0 ms', ja: '1 件の検査時間の中央値（大半は短文）。p99 は 3.0 ms', en: 'median time per text, mostly short ones, 3.0 ms at p99' } },
    ],
    how: {
      zh: ['14 条注入规则，其中中文、日文各 1 条；Base64 和十六进制会先解码再查。', '银行卡号先过 Luhn 校验，再换成占位符，返回时原样还原。', '拦截指向云元数据和内网的工具调用。', '下一步：在规则后面加一个小分类模型，专门对付改写过的攻击。'],
      ja: ['インジェクション検知ルールは 14 件（中国語・日本語は各 1 件）。Base64 と 16 進数はデコードして再検査。', 'カード番号は Luhn チェック後にプレースホルダへ置換し、応答時に復元。', 'クラウドのメタデータや内部ネットワーク宛てのツール呼び出しを遮断。', '今後：ルールの後段に小さな分類モデルを置き、言い換えに対応。'],
      en: ['14 injection rules, one each for Chinese and Japanese. Base64 and hex are decoded and rescanned.', 'Card numbers are Luhn-checked, swapped for placeholders, and restored on the way back.', 'Tool calls to cloud metadata and internal networks are blocked.', 'Next: a small classifier behind the rules, aimed at reworded attacks.'],
    },
    limits: { zh: '仓库自带的测试检出率是 100%，但那些样本和规则出自同一套模板，只能当回归测试用。藏在工具返回内容里、又没有典型句式的注入，1,054 条（62 种指令）一条都没拦住（InjecAgent）。网上收集的日常提示词有 8.9% 被拦，其中多数含有 ignore previous instructions 一类的句子。', ja: 'リポジトリ付属のテストでは検出率 100% ですが、サンプルがルールと同じテンプレート由来のため、回帰テストとしての意味しかありません。ツールの応答に埋め込まれた、決まり文句のない攻撃は 1,054 件（指示は 62 種類）すべて見逃しました（InjecAgent）。ネットで集めた日常的なプロンプトでは 8.9% を遮断し、その多くは ignore previous instructions のような文を含んでいました。', en: 'The repository’s own test reports 100% detection, but its samples come from the same templates as the rules, so it only serves as a regression test. Injections hidden in tool output without a stock phrase all got through, 1,054 of 1,054 cases built from 62 instructions (InjecAgent). In a set of everyday prompts collected online, 8.9% were blocked, and most of those contained a phrase like "ignore previous instructions".' },
    links: [{ label: demo, url: `${LIVE}/sentinel-eval/` }, { label: source, url: `${GH}/sentinel-eval` }, { label: evidence, url: `${PROOF}/sentinel_eval` }],
  },
  {
    id: 'tokyo-gas',
    nav: { zh: '东京燃气', ja: '東京ガス', en: 'Tokyo Gas' },
    sign: 'FLAME',
    name: 'tokyogas_workshop_F',
    head: { zh: '东京燃气冬季\u200b工作坊，\u200bF\u00a0班的原型。', ja: '東京ガスの冬ワークショップ、\u200bF\u00a0班の試作品。', en: 'A Team F prototype from the Tokyo Gas winter workshop.' },
    body: { zh: '短期团队项目，公开仓库目前只有 README。', ja: 'チームで取り組んだ短期プロジェクトです。公開リポジトリは現在 README のみです。', en: 'A short team project. The public repository only holds a README for now.' },
    act: { zh: '开大火', ja: '火を強める', en: 'Turn up the flame' },
    hint: { zh: '火会朝指针的方向偏', ja: '炎はポインターの方へなびきます', en: 'The flame leans toward the pointer' },
    links: [{ label: repo, url: `${GH}/tokyogas_workshop_F` }],
  },
  {
    id: 'dawn',
    nav: { zh: '天亮', ja: '夜明け', en: 'Dawn' },
    sign: '',
    name: 'MA ZIYE',
    head: { zh: '五个项目，\u200b每个都能细聊。', ja: '5 つとも、\u200b詳しくお話しできます。', en: 'Five projects I can walk you through.' },
    body: {
      zh: '我是九州大学的硕士生，做大模型推理和调试方面的工具。',
      ja: '九州大学大学院の修士課程で、LLM の推論とデバッグに使うツールを作っています。',
      en: 'I am a master’s student at Kyushu University, building tools for LLM inference and debugging.',
    },
    recap: [
      { to: 'kv-lab', line: { zh: '算推理要占多少显存，71 项模型配置核对一致', ja: '推論に必要なメモリを計算。モデル設定 71 項目が一致', en: 'Sizes inference memory. 71\u00a0of\u00a071 model settings match' } },
      { to: 'trace-diff', line: { zh: '找出哪一步变慢了，复算 125,014 个耗时值无误', ja: '遅くなった箇所を特定。所要時間 125,014 件を検算済み', en: 'Finds what got slower. 125,014 timings rechecked' } },
      { to: 'aegis-flow', line: { zh: '模拟三成调用被限流，完成率 84.4%，单纯重试 42.9%', ja: '3 割が制限される模擬環境で完走率 84.4%、再試行のみは 42.9%', en: 'Survives rate limits. 84.4% finish, 42.9% with plain retry (simulated)' } },
      { to: 'prism-rag', line: { zh: '多语言检索，SciFact 上 BM25 的 NDCG@10 为 0.835', ja: '多言語検索。SciFact での BM25 の NDCG@10 は 0.835', en: 'Multilingual search. BM25 NDCG@10 is 0.835 on SciFact' } },
      { to: 'sentinel-eval', line: { zh: '拦提示词注入，52,002\u00a0条普通指令零误拦，人写的攻击拦下 18.7%', ja: '注入攻撃を検出。通常の指示 52,002\u00a0件で誤検知 0、人が書いた攻撃は 18.7%', en: 'Prompt-injection filter. Stops 18.7% of human-written attacks, 0 of 52,002 plain requests' } },
    ],
    hint: { zh: '防波堤上的五盏灯也能点，会带你回到对应的项目', ja: '防波堤の 5 つの灯りからも、各プロジェクトに戻れます', en: 'The five lamps on the breakwater lead back to the projects too' },
    links: [
      { label: { zh: '看简历', ja: '職務経歴書を見る', en: 'View resume' }, url: './console/index.html#resume' },
      { label: { zh: 'GitHub 主页', ja: 'GitHub', en: 'GitHub' }, url: GH },
      { label: { zh: MAIL, ja: MAIL, en: MAIL }, url: `mailto:${MAIL}` },
    ],
  },
];
