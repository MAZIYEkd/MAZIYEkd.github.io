import React, { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Locale, TrilingualText } from '../config/profile.config';
import { t } from '../data/ui.i18n';

interface ModelSpec {
  id: 'llama-3.1-8b' | 'llama-3.1-70b' | 'qwen-2.5-72b' | 'deepseek-v3-mla';
  shortLabel: string;
  paramsB: number;
  activeParamsB: number;
  nLayers: number;
  dModel: number;
  nQHeads: number;
  nKvHeads: number;
  headDim: number;
  attentionType: 'gqa' | 'mla';
  isMoe?: boolean;
  nRoutedExperts?: number;
  nActiveExperts?: number;
  kvLoraRank?: number;
  qkRopeHeadDim?: number;
  defaultTp: number;
  /** Attention type as shown beside the slider. */
  arch: string;
}

type Precision = 'bf16' | 'fp8' | 'int4';

// Published model configurations, the same values as kv_lab/specs.py in kv-lab
const MODELS: ModelSpec[] = [
  {
    id: 'llama-3.1-8b',
    shortLabel: 'Llama 8B',
    paramsB: 8.03,
    activeParamsB: 8.03,
    nLayers: 32,
    dModel: 4096,
    nQHeads: 32,
    nKvHeads: 8,
    headDim: 128,
    attentionType: 'gqa',
    defaultTp: 1,
    arch: 'GQA 4:1',
  },
  {
    id: 'llama-3.1-70b',
    shortLabel: 'Llama 70B',
    paramsB: 70.6,
    activeParamsB: 70.6,
    nLayers: 80,
    dModel: 8192,
    nQHeads: 64,
    nKvHeads: 8,
    headDim: 128,
    attentionType: 'gqa',
    defaultTp: 2,
    arch: 'GQA 8:1',
  },
  {
    id: 'qwen-2.5-72b',
    shortLabel: 'Qwen 72B',
    paramsB: 72.7,
    activeParamsB: 72.7,
    nLayers: 80,
    dModel: 8192,
    nQHeads: 64,
    nKvHeads: 8,
    headDim: 128,
    attentionType: 'gqa',
    defaultTp: 2,
    arch: 'GQA 8:1',
  },
  {
    id: 'deepseek-v3-mla',
    shortLabel: 'DeepSeek V3',
    paramsB: 671.0,
    activeParamsB: 37.0,
    nLayers: 61,
    dModel: 7168,
    nQHeads: 128,
    nKvHeads: 128,
    headDim: 128,
    attentionType: 'mla',
    isMoe: true,
    nRoutedExperts: 256,
    nActiveExperts: 8,
    kvLoraRank: 512,
    qkRopeHeadDim: 64,
    defaultTp: 8,
    arch: 'MLA (512 + 64)',
  },
];

// NVIDIA H100 SXM 80GB datasheet, dense figures (no 2:4 sparsity)
const H100 = {
  name: 'H100 SXM 80GB',
  vramGib: 80.0,
  memBandwidthGbps: 3350.0,
  peakBf16Tflops: 989.0,
  peakFp8Tflops: 1979.0,
};

const GIB = 1024 ** 3;
const RUNTIME_OVERHEAD_BYTES = GIB; // 1 GiB CUDA context baseline
const PREFILL_CHUNK_CAP = 2048;
const INT4_GROUP_SIZE = 128;
const BATCH_SIZE = 8;
const MFU = 0.55;
const BW_UTIL = 0.70;
const TP_OPTIONS = [1, 2, 4, 8];

function effectiveBytesPerElem(precision: Precision): number {
  if (precision === 'bf16') return 2.0;
  if (precision === 'fp8') return 1.0;
  return 0.5 + 2.0 / INT4_GROUP_SIZE; // 0.515625 B/param (4.125 bits/param)
}

function formatBytesCompact(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MiB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
  return `${Math.round(bytes)} B`;
}

/** The formulas of kv_lab/physics.py, for one GPU type and a fixed batch size. */
function computeStats(model: ModelSpec, precision: Precision, ctxTokens: number, tp: number) {
  const elemBytes = effectiveBytesPerElem(precision);

  const wTotal = model.paramsB * 1e9 * elemBytes;
  const wPerGpu = wTotal / tp;

  const kvPerTokTotal =
    model.attentionType === 'mla'
      ? ((model.kvLoraRank ?? 0) + (model.qkRopeHeadDim ?? 0)) * model.nLayers * elemBytes
      : 2 * model.nLayers * model.nKvHeads * model.headDim * elemBytes;

  const kvPerTokMha = 2 * model.nLayers * model.nQHeads * model.headDim * elemBytes;
  const kvCompression = kvPerTokMha / kvPerTokTotal;

  // MLA caches compressed latent shared across Q heads -> replicated under standard TP
  const effKvShards = model.attentionType === 'mla' ? 1 : Math.min(tp, model.nKvHeads);
  const kvPerTokGpu = kvPerTokTotal / effKvShards;

  const kvTotal = kvPerTokTotal * ctxTokens * BATCH_SIZE;
  const kvPerGpu = kvPerTokGpu * ctxTokens * BATCH_SIZE;

  const activeTokens = Math.min(Math.max(1, ctxTokens), PREFILL_CHUNK_CAP);
  const actBytes = Math.min((BATCH_SIZE * activeTokens * model.dModel * 2 * 8) / tp, 8.0 * GIB);
  const overheadPerGpu = RUNTIME_OVERHEAD_BYTES + actBytes;

  const capBytes = H100.vramGib * GIB;
  const usedPerGpu = wPerGpu + kvPerGpu + overheadPerGpu;
  const isOom = usedPerGpu > capBytes;

  // Max batch at current ctxTokens
  let maxBatch = 0;
  const avail = capBytes - wPerGpu;
  if (avail > RUNTIME_OVERHEAD_BYTES) {
    const perSeqKv = ctxTokens * kvPerTokGpu;
    let rough = Math.min(100_000, Math.floor((avail - RUNTIME_OVERHEAD_BYTES) / perSeqKv));
    while (rough > 0) {
      const ovh =
        RUNTIME_OVERHEAD_BYTES +
        Math.min((rough * activeTokens * model.dModel * 2 * 8) / tp, 8.0 * GIB);
      if (wPerGpu + rough * perSeqKv + ovh <= capBytes) {
        maxBatch = rough;
        break;
      }
      rough -= 1;
    }
  }

  // Roofline (INT4 weight-only dequantizes to BF16 Tensor Cores)
  const peakTflopsGpu = precision === 'fp8' ? H100.peakFp8Tflops : H100.peakBf16Tflops;
  const effFlopsTotal = peakTflopsGpu * 1e12 * tp * MFU;
  const effBwTotal = H100.memBandwidthGbps * 1e9 * tp * BW_UTIL;
  const effRidge = effFlopsTotal / effBwTotal;

  const attnDim = model.nQHeads * model.headDim;
  const linearFlopsPerTok = 2.0 * model.activeParamsB * 1e9;

  // Decode
  let actFrac = 1.0;
  if (model.isMoe && model.nRoutedExperts && model.nActiveExperts) {
    const pSingle = model.nActiveExperts / model.nRoutedExperts;
    const pTouched = 1.0 - Math.pow(1.0 - pSingle, BATCH_SIZE);
    const baseFrac = model.activeParamsB / model.paramsB;
    actFrac = Math.min(1.0, baseFrac + (1.0 - baseFrac) * pTouched);
  }
  const decodeFlops =
    BATCH_SIZE * (linearFlopsPerTok + 4.0 * model.nLayers * attnDim * ctxTokens);
  const decodeBytes = wTotal * actFrac + kvTotal;
  const decodeAi = decodeFlops / decodeBytes;
  const tpotMs = Math.max(decodeFlops / effFlopsTotal, decodeBytes / effBwTotal) * 1000.0;
  const tokensPerSec = BATCH_SIZE / (tpotMs / 1000.0);

  return {
    kvPerTokTotal,
    kvCompression,
    weightGib: wPerGpu / GIB,
    kvGib: kvPerGpu / GIB,
    overheadGib: overheadPerGpu / GIB,
    usedGib: usedPerGpu / GIB,
    isOom,
    maxBatch,
    decodeAi,
    effRidge,
    decodeBound: decodeAi >= effRidge ? ('compute' as const) : ('memory' as const),
    tpotMs,
    tokensPerSec,
    isKvReplicated: model.attentionType === 'mla' && tp > 1,
  };
}

const COPY = {
  heading: {
    en: 'Try it: KV cache and GPU memory',
    zh: '动手算：KV 缓存与显存',
    ja: '計算してみる：KV キャッシュと GPU メモリ',
  },
  lead: {
    en: 'Calculated in your browser from published model configurations and the dense figures in the H100 SXM 80GB datasheet. The cache sizes follow directly from those numbers. Overhead and speed are estimates.',
    zh: '在浏览器里直接计算，数据来自公开的模型结构和 H100 SXM 80GB 规格书（用稠密算力，不用稀疏算力）。缓存大小由这些参数直接得出，运行时开销和速度是估算。',
    ja: '公開されているモデル構成と H100 SXM 80GB のデータシート（スパース性を使わない値）をもとに、ブラウザ内で計算します。キャッシュの大きさはこれらの値からそのまま求まります。実行時のオーバーヘッドと速度は推定です。',
  },
  models: { en: 'Model', zh: '模型', ja: 'モデル' },
  precision: { en: 'Precision', zh: '精度', ja: '精度' },
  gpus: { en: 'Number of GPUs', zh: 'GPU 数量', ja: 'GPU の数' },
  context: { en: 'Context length', zh: '上下文长度', ja: 'コンテキスト長' },
  perGpu: { en: 'memory per GPU', zh: '每张卡的显存', ja: 'GPU 1 枚あたりのメモリ' },
  fits: { en: 'Fits', zh: '放得下', ja: '収まる' },
  tooBig: { en: 'Does not fit', zh: '放不下', ja: '収まらない' },
  weights: { en: 'Weights', zh: '权重', ja: '重み' },
  kvCache: { en: 'KV cache', zh: 'KV 缓存', ja: 'KV キャッシュ' },
  kvCopied: { en: 'KV cache (a copy on each GPU)', zh: 'KV 缓存（每张卡各存一份）', ja: 'KV キャッシュ（各 GPU に複製）' },
  overhead: { en: 'Overhead (estimate)', zh: '运行时开销（估算）', ja: 'オーバーヘッド（推定）' },
  perToken: { en: 'KV cache per token', zh: '每 token 的 KV 缓存', ja: '1 トークンの KV キャッシュ' },
  timePerToken: { en: 'Time per output token (estimate)', zh: '每个输出 token 的耗时（估算）', ja: '出力 1 トークンの時間（推定）' },
  noSpeed: { en: 'no estimate, it does not fit', zh: '放不下，不作估算', ja: '収まらないため推定なし' },
  note: {
    en: 'Assumes 55% of peak compute, 70% of memory bandwidth and 1 GiB of runtime overhead plus activation buffers, with the KV cache in the same precision as the weights. Traffic between GPUs and kernel launch time are left out. The full multi-head cache is hypothetical: it gives every query head its own key and value.',
    zh: '假设能用到 55% 的峰值算力和 70% 的显存带宽，运行时占 1 GiB 再加激活值的缓冲，KV 缓存与权重同精度。没有计入 GPU 之间的通信和内核启动时间。完整多头缓存是假想的对比对象，即每个查询头都有自己的键和值。',
    ja: '演算性能の 55%、メモリ帯域の 70%、実行環境に 1 GiB と活性化用のバッファを使い、KV キャッシュは重みと同じ精度と仮定しています。GPU 間の通信とカーネルの起動時間は含みません。完全なマルチヘッドは仮想の比較対象で、すべてのクエリヘッドが専用のキーとバリューを持つ場合です。',
  },
  more: {
    en: 'Open kv-lab for the full roofline and PagedAttention views',
    zh: '打开 kv-lab，看完整的 Roofline 图和 PagedAttention 模拟',
    ja: 'kv-lab でルーフライン図と PagedAttention を詳しく見る',
  },
} satisfies Record<string, TrilingualText>;

/** Sentences with numbers in them, worded for each language. */
const PHRASES: Record<
  Locale,
  {
    setup: (batch: number, arch: string, layers: number) => string;
    vsFull: (times: string) => string;
    maxBatch: (ctxK: number) => string;
    storage: (precision: Precision) => string;
    speed: (tokens: string, bound: 'compute' | 'memory') => string;
    decode: (ratio: string) => string;
    ridge: string;
    bar: (used: string) => string;
  }
> = {
  en: {
    setup: (batch, arch, layers) => `batch ${batch}, ${arch}, ${layers} layers`,
    vsFull: (times) => `1/${times} of a full multi-head cache`,
    maxBatch: (ctxK) => `Largest batch at ${ctxK}k`,
    storage: (precision) =>
      precision === 'int4' ? '4.125 bits per value' : precision === 'fp8' ? '1 byte per value' : '2 bytes per value',
    speed: (tokens, bound) => `about ${tokens} tokens/s, limited by ${bound}`,
    decode: (ratio) => `decode ${ratio} FLOP/byte`,
    ridge: 'ridge',
    bar: (used) => `${used} of 80 GiB used on each GPU`,
  },
  zh: {
    setup: (batch, arch, layers) => `批量 ${batch}，${arch}，${layers} 层`,
    vsFull: (times) => `完整多头缓存的 1/${times}`,
    maxBatch: (ctxK) => `${ctxK}k 时的最大批量`,
    storage: (precision) =>
      precision === 'int4' ? '每个数值 4.125 比特' : precision === 'fp8' ? '每个数值 1 字节' : '每个数值 2 字节',
    speed: (tokens, bound) => `约 ${tokens} token/s，受限于${bound === 'memory' ? '显存带宽' : '算力'}`,
    decode: (ratio) => `解码 ${ratio} FLOP/字节`,
    ridge: '拐点',
    bar: (used) => `每张卡 80 GiB 显存中占用 ${used} GiB`,
  },
  ja: {
    setup: (batch, arch, layers) => `バッチ ${batch}、${arch}、${layers} 層`,
    vsFull: (times) => `完全なマルチヘッドの 1/${times}`,
    maxBatch: (ctxK) => `${ctxK}k での最大バッチ`,
    storage: (precision) =>
      precision === 'int4' ? '1 値あたり 4.125 ビット' : precision === 'fp8' ? '1 値あたり 1 バイト' : '1 値あたり 2 バイト',
    speed: (tokens, bound) => `約 ${tokens} トークン/秒、${bound === 'memory' ? 'メモリ帯域' : '演算性能'}で頭打ち`,
    decode: (ratio) => `デコード ${ratio} FLOP/バイト`,
    ridge: '折れ点',
    bar: (used) => `各 GPU の 80 GiB のうち ${used} GiB を使用`,
  },
};

interface MiniKvWidgetProps {
  locale: Locale;
}

export const MiniKvWidget: React.FC<MiniKvWidgetProps> = ({ locale }) => {
  const [modelId, setModelId] = useState<ModelSpec['id']>('llama-3.1-70b');
  const [ctxK, setCtxK] = useState<number>(8); // 1..128 (in 1024-token units)
  const [precision, setPrecision] = useState<Precision>('fp8');
  const [tp, setTp] = useState<number>(2);

  const say = PHRASES[locale];
  const model = MODELS.find((m) => m.id === modelId) ?? MODELS[1];
  const ctxTokens = ctxK * 1024;

  const stats = useMemo(
    () => computeStats(model, precision, ctxTokens, tp),
    [model, precision, ctxTokens, tp],
  );

  const handleSelectModel = (next: ModelSpec) => {
    setModelId(next.id);
    setTp(next.defaultTp);
  };

  // SVG VRAM stacked bar geometry (scale dynamically if heavily OOM so user sees overflow past 80 GiB line)
  const barMaxGib = Math.max(H100.vramGib * 1.15, stats.usedGib * 1.06);
  const trackW = 540;
  const wPx = Math.max(0, (stats.weightGib / barMaxGib) * trackW);
  const kvPx = Math.max(0, (stats.kvGib / barMaxGib) * trackW);
  const ovhPx = Math.max(0, (stats.overheadGib / barMaxGib) * trackW);
  const capX = (H100.vramGib / barMaxGib) * trackW;

  // Roofline spark-chart coordinates (log scale X: 1..1000 FLOP/B)
  const roofW = 196;
  const roofH = 66;
  const xMin = Math.log10(1);
  const xMax = Math.log10(2000);
  const aiToX = (ai: number) => {
    const clamped = Math.max(1, Math.min(2000, ai));
    return 6 + ((Math.log10(clamped) - xMin) / (xMax - xMin)) * (roofW - 12);
  };
  const ridgeX = aiToX(stats.effRidge);
  const decX = aiToX(stats.decodeAi);
  // On log axes the memory side of the roof is a straight line, so the point sits on it.
  const decY = 56 - Math.min(1, (decX - 6) / (ridgeX - 6)) * 42;

  return (
    <section id="kv-calculator" className="editorial-section">
      <div className="page-col">
        <div className="section-head-row">
          <h2 className="editorial-h2">
            {t(COPY.heading, locale)}
          </h2>
          <span className="section-count mono">kv-lab</span>
        </div>

        <p className="editorial-lead">{t(COPY.lead, locale)}</p>

        <div className="kv-widget">
          {/* Controls Row */}
          <div className="kv-controls-top">
            <div className="seg-tabs" role="group" aria-label={t(COPY.models, locale)}>
              {MODELS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={m.id === model.id}
                  className={`seg-tab ${m.id === model.id ? 'active' : ''}`}
                  onClick={() => handleSelectModel(m)}
                >
                  {m.shortLabel}
                </button>
              ))}
            </div>

            <div className="kv-right-toggles">
              <div className="seg-tabs seg-tabs-compact" role="group" aria-label={t(COPY.precision, locale)}>
                {(['bf16', 'fp8', 'int4'] as Precision[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={precision === p}
                    className={`seg-tab mono ${precision === p ? 'active' : ''}`}
                    onClick={() => setPrecision(p)}
                  >
                    {p.toUpperCase()}
                  </button>
                ))}
              </div>

              <div className="seg-tabs seg-tabs-compact" role="group" aria-label={t(COPY.gpus, locale)}>
                {TP_OPTIONS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={tp === n}
                    aria-label={`${n} GPU`}
                    className={`seg-tab mono ${tp === n ? 'active' : ''}`}
                    onClick={() => setTp(n)}
                  >
                    {n}×
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Context Slider Row */}
          <div className="kv-slider-row">
            <div className="kv-slider-head">
              <label htmlFor="kv-ctx-slider" className="kv-slider-label">
                {t(COPY.context, locale)}{' '}
                <span className="kv-slider-sub">{say.setup(BATCH_SIZE, model.arch, model.nLayers)}</span>
              </label>
              <span className="mono kv-ctx-readout">
                {ctxTokens.toLocaleString('en-US')} tokens
              </span>
            </div>

            <input
              id="kv-ctx-slider"
              type="range"
              min={1}
              max={128}
              step={1}
              value={ctxK}
              aria-valuetext={`${ctxTokens.toLocaleString('en-US')} tokens`}
              onChange={(e) => setCtxK(Number(e.target.value))}
              className="kv-range"
            />

            <div className="kv-ticks mono">
              {[1, 8, 16, 32, 64, 96, 128].map((tick) => (
                <button
                  key={tick}
                  type="button"
                  className={`kv-tick-btn ${ctxK === tick ? 'active' : ''}`}
                  onClick={() => setCtxK(tick)}
                >
                  {tick}k
                </button>
              ))}
            </div>
          </div>

          {/* SVG Stacked VRAM Bar */}
          <div className="kv-bar-panel">
            <div className="kv-bar-meta">
              <span className="mono kv-gpu-label">
                {tp}× {H100.name}, {t(COPY.perGpu, locale)}
              </span>
              <span className={`kv-fit-badge mono ${stats.isOom ? 'oom' : 'fits'}`}>
                {t(stats.isOom ? COPY.tooBig : COPY.fits, locale)}: {stats.usedGib.toFixed(1)} / {H100.vramGib} GiB
              </span>
            </div>

            <svg
              viewBox={`0 0 ${trackW} 46`}
              className="kv-vram-svg"
              role="img"
              aria-label={say.bar(stats.usedGib.toFixed(1))}
            >
              {/* Track background */}
              <rect
                x="0"
                y="8"
                width={trackW}
                height="24"
                rx="5"
                className="kv-track-bg"
              />
              {/* Overflow warning zone beyond 80 GiB */}
              {stats.isOom && (
                <rect
                  x={capX}
                  y="8"
                  width={Math.max(0, trackW - capX)}
                  height="24"
                  rx="4"
                  className="kv-oom-zone"
                />
              )}
              {/* Stacked segments */}
              <rect
                x="0"
                y="8"
                width={wPx}
                height="24"
                rx="4"
                className="kv-seg-weights"
              />
              <rect
                x={wPx}
                y="8"
                width={kvPx}
                height="24"
                className={stats.isOom ? 'kv-seg-kv-oom' : 'kv-seg-kv'}
              />
              <rect
                x={wPx + kvPx}
                y="8"
                width={ovhPx}
                height="24"
                rx="2"
                className="kv-seg-ovh"
              />
              {/* 80 GiB H100 capacity line */}
              <line
                x1={capX}
                y1="2"
                x2={capX}
                y2="37"
                className="kv-cap-line"
              />
              <text x={Math.min(trackW - 44, Math.max(4, capX - 38))} y="45" className="kv-cap-text mono">
                80 GiB
              </text>
            </svg>

            <div className="kv-legend">
              <span className="kv-leg-item">
                <span className="kv-swatch kv-swatch-w" />
                <span>{t(COPY.weights, locale)}</span>
                <strong className="mono">{stats.weightGib.toFixed(2)} GiB</strong>
              </span>
              <span className="kv-leg-item">
                <span className="kv-swatch kv-swatch-kv" />
                <span>{t(stats.isKvReplicated ? COPY.kvCopied : COPY.kvCache, locale)}</span>
                <strong className="mono">{stats.kvGib.toFixed(2)} GiB</strong>
              </span>
              <span className="kv-leg-item">
                <span className="kv-swatch kv-swatch-ovh" />
                <span>{t(COPY.overhead, locale)}</span>
                <strong className="mono">{stats.overheadGib.toFixed(2)} GiB</strong>
              </span>
            </div>
          </div>

          {/* Metrics + Roofline sparkline */}
          <div className="kv-bottom-grid">
            <div className="kv-stats-grid">
              <div className="kv-stat-cell">
                <span className="kv-stat-lbl">{t(COPY.perToken, locale)}</span>
                <strong className="mono kv-stat-val">
                  {formatBytesCompact(stats.kvPerTokTotal)}
                </strong>
                <span className="kv-stat-sub">{say.vsFull(stats.kvCompression.toFixed(1))}</span>
              </div>
              <div className="kv-stat-cell">
                <span className="kv-stat-lbl">{say.maxBatch(ctxK)}</span>
                <strong className="mono kv-stat-val">{stats.maxBatch}</strong>
                <span className="kv-stat-sub">{say.storage(precision)}</span>
              </div>
              <div className="kv-stat-cell">
                <span className="kv-stat-lbl">{t(COPY.timePerToken, locale)}</span>
                <strong className="mono kv-stat-val">
                  {stats.isOom ? 'n/a' : `${stats.tpotMs.toFixed(1)} ms`}
                </strong>
                <span className="kv-stat-sub">
                  {stats.isOom
                    ? t(COPY.noSpeed, locale)
                    : say.speed(Math.round(stats.tokensPerSec).toLocaleString('en-US'), stats.decodeBound)}
                </span>
              </div>
            </div>

            <div className="kv-roofline-mini">
              <div className="kv-roof-head">
                <span>{say.decode(stats.decodeAi.toFixed(1))}</span>
                <span>
                  {say.ridge} {stats.effRidge.toFixed(0)}
                </span>
              </div>
              <svg viewBox={`0 0 ${roofW} ${roofH}`} className="kv-roof-svg" aria-hidden="true">
                <line x1="6" y1="56" x2={roofW - 6} y2="56" stroke="currentColor" opacity="0.16" strokeWidth="1" />
                <line x1={ridgeX} y1="14" x2={ridgeX} y2="56" stroke="currentColor" opacity="0.14" strokeDasharray="2 2" />
                <path
                  d={`M 6 56 L ${ridgeX} 14 L ${roofW - 6} 14`}
                  fill="none"
                  stroke="var(--ink)"
                  strokeWidth="1.5"
                />
                <circle cx={decX} cy={decY} r="4" fill="var(--series-blue)" />
                <circle cx={decX} cy={decY} r="7" fill="var(--series-blue)" opacity="0.16" />
                <text x={ridgeX} y="10" textAnchor="middle" className="kv-roof-lbl">
                  {say.ridge}
                </text>
              </svg>
            </div>
          </div>

          {/* Footer link to full kv-lab */}
          <div className="kv-footer">
            <span className="kv-footer-note">{t(COPY.note, locale)}</span>
            <a
              href="https://maziyekd.github.io/kv-lab/"
              target="_blank"
              rel="noopener noreferrer"
              className="kv-cta-link"
            >
              <span>{t(COPY.more, locale)}</span>
              <ArrowUpRight size={13} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
