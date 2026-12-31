import React, { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Locale } from '../config/profile.config';

interface ModelSpec {
  id: 'llama-3.1-8b' | 'llama-3.1-70b' | 'qwen-2.5-72b' | 'deepseek-v3-mla';
  label: string;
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
  archNote: string;
}

type Precision = 'bf16' | 'fp8' | 'int4';

// Exact published configs matching kv-lab/kv_lab/specs.py
const MODELS: ModelSpec[] = [
  {
    id: 'llama-3.1-8b',
    label: 'Llama 3.1 8B',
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
    archNote: 'GQA 4:1 · 32 layers',
  },
  {
    id: 'llama-3.1-70b',
    label: 'Llama 3.1 70B',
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
    archNote: 'GQA 8:1 · 80 layers',
  },
  {
    id: 'qwen-2.5-72b',
    label: 'Qwen 2.5 72B',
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
    archNote: 'GQA 8:1 · 80 layers',
  },
  {
    id: 'deepseek-v3-mla',
    label: 'DeepSeek V3 (MLA)',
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
    archNote: 'MLA (512+64) · 671B MoE (37B active)',
  },
];

// NVIDIA H100 SXM 80GB dense Tensor Core datasheet limits (no 2:4 sparsity)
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
  const utilPct = (usedPerGpu / capBytes) * 100.0;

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
  const nominalRidge = (peakTflopsGpu * 1e12) / (H100.memBandwidthGbps * 1e9);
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
    utilPct,
    isOom,
    maxBatch,
    decodeAi,
    nominalRidge,
    effRidge,
    decodeBound: decodeAi >= effRidge ? ('compute' as const) : ('memory' as const),
    tpotMs,
    tokensPerSec,
    isKvReplicated: model.attentionType === 'mla' && tp > 1,
    elemBytes,
  };
}

interface MiniKvWidgetProps {
  locale: Locale;
}

export const MiniKvWidget: React.FC<MiniKvWidgetProps> = ({ locale }) => {
  const [modelId, setModelId] = useState<ModelSpec['id']>('llama-3.1-70b');
  const [ctxK, setCtxK] = useState<number>(8); // 1..128 (in 1024-token units)
  const [precision, setPrecision] = useState<Precision>('fp8');
  const [tp, setTp] = useState<number>(2);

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
  const decRatio = Math.min(1, stats.decodeAi / stats.effRidge);
  const decY = 56 - decRatio * 42;

  return (
    <section id="kv-calculator" className="editorial-section">
      <div className="page-col">
        <div className="section-head-row">
          <h2 className="editorial-h2">
            {locale === 'ja'
              ? 'ライブ計算：KVキャッシュ & VRAM'
              : locale === 'zh'
                ? '实时计算：KV 缓存与显存'
                : 'Try it: KV-cache & VRAM budget'}
          </h2>
          <span className="section-count mono">kv-lab</span>
        </div>

        <p className="editorial-lead">
          {locale === 'ja'
            ? '公開モデル設定とH100 SXM 80GB（Dense Tensor Core）の仕様値だけで厳密に計算します。擬似ベンチマークではありません。'
            : locale === 'zh'
              ? '直接使用公开模型参数与 H100 SXM 80GB（稠密 Tensor Core）手册指标进行解析计算，零模拟假数据。'
              : 'Exact analytical math directly from published model configs and H100 SXM 80GB dense Tensor Core specs — zero synthetic benchmarks.'}
        </p>

        <div className="kv-widget">
          {/* Controls Row */}
          <div className="kv-controls-top">
            <div className="seg-tabs" role="tablist" aria-label="Model architecture">
              {MODELS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={m.id === model.id}
                  className={`seg-tab ${m.id === model.id ? 'active' : ''}`}
                  onClick={() => handleSelectModel(m)}
                >
                  {m.shortLabel}
                </button>
              ))}
            </div>

            <div className="kv-right-toggles">
              <div className="seg-tabs seg-tabs-compact" role="group" aria-label="Precision">
                {(['bf16', 'fp8', 'int4'] as Precision[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`seg-tab mono ${precision === p ? 'active' : ''}`}
                    onClick={() => setPrecision(p)}
                  >
                    {p.toUpperCase()}
                  </button>
                ))}
              </div>

              <div className="seg-tabs seg-tabs-compact" role="group" aria-label="Tensor parallelism">
                {TP_OPTIONS.map((n) => (
                  <button
                    key={n}
                    type="button"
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
                {locale === 'ja'
                  ? 'コンテキスト長'
                  : locale === 'zh'
                    ? '上下文长度'
                    : 'Context length'}{' '}
                <span className="mono kv-slider-sub">
                  (batch {BATCH_SIZE} · {model.archNote})
                </span>
              </label>
              <span className="mono kv-ctx-readout">
                {ctxK}k tokens{' '}
                <span className="kv-ctx-exact">({ctxTokens.toLocaleString()})</span>
              </span>
            </div>

            <input
              id="kv-ctx-slider"
              type="range"
              min={1}
              max={128}
              step={1}
              value={ctxK}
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
                {tp}× {H100.name} · per-GPU VRAM
              </span>
              <span className={`kv-fit-badge mono ${stats.isOom ? 'oom' : 'fits'}`}>
                {stats.isOom ? 'OOM' : 'FITS'} · {stats.usedGib.toFixed(2)} / {H100.vramGib.toFixed(0)} GiB ({stats.utilPct.toFixed(1)}%)
              </span>
            </div>

            <svg
              viewBox={`0 0 ${trackW} 46`}
              className="kv-vram-svg"
              role="img"
              aria-label={`Per-GPU VRAM usage ${stats.usedGib.toFixed(2)} of 80 GiB`}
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
                80 GiB cap
              </text>
            </svg>

            <div className="kv-legend">
              <span className="kv-leg-item">
                <span className="kv-swatch kv-swatch-w" />
                <span>Weights</span>
                <strong className="mono">{stats.weightGib.toFixed(2)} GiB</strong>
              </span>
              <span className="kv-leg-item">
                <span className="kv-swatch kv-swatch-kv" />
                <span>KV cache{stats.isKvReplicated ? ' (replicated)' : ''}</span>
                <strong className="mono">{stats.kvGib.toFixed(2)} GiB</strong>
              </span>
              <span className="kv-leg-item">
                <span className="kv-swatch kv-swatch-ovh" />
                <span>Runtime + act.</span>
                <strong className="mono">{stats.overheadGib.toFixed(2)} GiB</strong>
              </span>
            </div>
          </div>

          {/* Metrics + Roofline sparkline */}
          <div className="kv-bottom-grid">
            <div className="kv-stats-grid">
              <div className="kv-stat-cell">
                <span className="kv-stat-lbl">KV / token (model)</span>
                <strong className="mono kv-stat-val">
                  {formatBytesCompact(stats.kvPerTokTotal)}
                </strong>
                <span className="mono kv-stat-sub">
                  {stats.kvCompression.toFixed(1)}× vs naive MHA
                </span>
              </div>
              <div className="kv-stat-cell">
                <span className="kv-stat-lbl">Max batch @ {ctxK}k</span>
                <strong className="mono kv-stat-val">{stats.maxBatch}</strong>
                <span className="mono kv-stat-sub">
                  {precision === 'int4' ? '4.125 b/p (g=128)' : `${stats.elemBytes.toFixed(0)} B/elem`}
                </span>
              </div>
              <div className="kv-stat-cell">
                <span className="kv-stat-lbl">Est. decode TPOT</span>
                <strong className="mono kv-stat-val">{stats.tpotMs.toFixed(2)} ms</strong>
                <span className="mono kv-stat-sub">
                  {Math.round(stats.tokensPerSec).toLocaleString()} tok/s · {stats.decodeBound}-bound
                </span>
              </div>
            </div>

            <div className="kv-roofline-mini">
              <div className="kv-roof-head mono">
                <span>Decode AI {stats.decodeAi.toFixed(1)} FLOP/B</span>
                <span>ridge {stats.effRidge.toFixed(0)}</span>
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
                <text x={ridgeX} y="10" textAnchor="middle" className="kv-roof-lbl mono">
                  ridge
                </text>
              </svg>
            </div>
          </div>

          {/* Footer link to full kv-lab */}
          <div className="kv-footer">
            <span className="kv-footer-note">
              {locale === 'ja'
                ? 'MFU 55%・HBM帯域効率 70%（NCCL通信・カーネル起動遅延は非考慮）'
                : locale === 'zh'
                  ? '假设 MFU 55%、HBM 带宽利用率 70%（不含 NCCL 集合通信与内核启动开销）'
                  : 'Assumes 55% MFU, 70% HBM bandwidth util · omits NCCL all-reduce & kernel launch latency.'}
            </span>
            <a
              href="https://maziyekd.github.io/kv-lab/"
              target="_blank"
              rel="noopener noreferrer"
              className="kv-cta-link"
            >
              <span>
                {locale === 'ja'
                  ? 'フルの Roofline & PagedAttention ラボを開く'
                  : locale === 'zh'
                    ? '打开完整 Roofline 与 PagedAttention 实验室'
                    : 'Open full Roofline & PagedAttention lab'}
              </span>
              <ArrowUpRight size={13} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
