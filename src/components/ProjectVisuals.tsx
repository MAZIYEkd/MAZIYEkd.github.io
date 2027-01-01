import React from 'react';
import type { Locale, TrilingualText } from '../config/profile.config';
import { t } from '../data/ui.i18n';

const LABELS = {
  timetable: { en: 'timetable', zh: '时刻表', ja: '時刻表' },
  bus: { en: 'the bus', zh: '实际到站', ja: '実際のバス' },
  telegram: { en: 'telegram', zh: '电文', ja: '電文' },
  roofline: { en: 'roofline', zh: 'Roofline', ja: 'ルーフライン' },
  ridge: { en: 'ridge', zh: '拐点', ja: '折れ点' },
  decode: { en: 'decode', zh: '解码', ja: 'デコード' },
  prefill: { en: 'prefill', zh: '预填充', ja: 'プリフィル' },
  kvBlocks: { en: 'KV blocks', zh: 'KV 块', ja: 'KV ブロック' },
  before: { en: 'before', zh: '之前', ja: '変更前' },
  after: { en: 'after', zh: '之后', ja: '変更後' },
  sample: { en: '−66% (sample)', zh: '−66%（样例）', ja: '−66%（サンプル）' },
  vector: { en: 'vector', zh: '向量', ja: 'ベクトル' },
} satisfies Record<string, TrilingualText>;

/** Small line drawing at the top of each project card. */
export const ProjectSchematic: React.FC<{ id: string; locale: Locale }> = ({ id, locale }) => {
  if (id === 'kumamoto-bus-ontime') {
    // Seven stops of one trip: the timetable as a straight line, the bus drifting away from it
    const stops = [30, 74, 116, 160, 204, 246, 290];
    const late = [0, 4, 7, 15, 22, 34, 46];
    return (
      <svg viewBox="0 0 320 112" className="schematic-svg" aria-hidden="true">
        <defs>
          <pattern id="dots-bus" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="0.85" fill="currentColor" opacity="0.14" />
          </pattern>
        </defs>
        <rect width="320" height="112" fill="url(#dots-bus)" />
        <text className="schem-label" x="30" y="102">{t(LABELS.timetable, locale)}</text>
        <text className="schem-label" x="290" y="26" textAnchor="end">{t(LABELS.bus, locale)}</text>
        <line x1="30" y1="82" x2="290" y2="82" stroke="currentColor" opacity="0.28" strokeDasharray="3 3" />
        {stops.map((x, i) => (
          <line key={x} x1={x} y1={82} x2={x} y2={82 - late[i]} stroke="var(--series-blue)" strokeWidth="1.25" opacity="0.55" />
        ))}
        <polyline
          className="schem-edge"
          points={stops.map((x, i) => `${x},${82 - late[i]}`).join(' ')}
          fill="none"
          strokeWidth="1.75"
        />
        {stops.map((x, i) => (
          <circle key={x} cx={x} cy={82 - late[i]} r="3.2" fill={late[i] > 20 ? 'var(--series-blue)' : 'var(--ink)'} />
        ))}
      </svg>
    );
  }

  if (id === 'fukuoka-warning-guide') {
    // One telegram in, four explanations out
    return (
      <svg viewBox="0 0 320 112" className="schematic-svg" aria-hidden="true">
        <defs>
          <pattern id="dots-warn" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="0.85" fill="currentColor" opacity="0.14" />
          </pattern>
        </defs>
        <rect width="320" height="112" fill="url(#dots-warn)" />
        <text className="schem-label" x="26" y="26">{t(LABELS.telegram, locale)}</text>
        <rect className="schem-node" x="26" y="34" width="84" height="48" rx="6" />
        <rect className="schem-bar" x="36" y="44" width="48" height="5" rx="2" />
        <rect className="schem-bar" x="36" y="55" width="62" height="5" rx="2" />
        <rect className="schem-bar" x="36" y="66" width="38" height="5" rx="2" />
        {['日本語', 'やさしい日本語', '中文', 'English'].map((name, i) => (
          <g key={name}>
            <path className="schem-edge" d={`M110 58 C140 58, 146 ${22 + i * 23}, 176 ${22 + i * 23}`} />
            <rect className="schem-node" x="176" y={13 + i * 23} width="112" height="18" rx="5" />
            <text className="schem-label" x="186" y={25.5 + i * 23}>{name}</text>
          </g>
        ))}
      </svg>
    );
  }

  if (id === 'kv-lab') {
    return (
      <svg viewBox="0 0 320 112" className="schematic-svg" aria-hidden="true">
        <defs>
          <pattern id="dots-kv" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="0.85" fill="currentColor" opacity="0.14" />
          </pattern>
        </defs>
        <rect width="320" height="112" fill="url(#dots-kv)" />
        {/* Roofline plot on left */}
        <line x1="24" y1="88" x2="152" y2="88" stroke="currentColor" opacity="0.22" strokeWidth="1" />
        <line x1="24" y1="22" x2="24" y2="88" stroke="currentColor" opacity="0.22" strokeWidth="1" />
        <text className="schem-label" x="24" y="16">{t(LABELS.roofline, locale)}</text>
        {/* Dashed ceiling */}
        <line x1="24" y1="32" x2="148" y2="32" stroke="currentColor" opacity="0.18" strokeDasharray="3 3" strokeWidth="1" />
        {/* Slanted memory wall + compute flat */}
        <path
          className="schem-edge schem-roof-line"
          d="M24 88 L88 32 L148 32"
          strokeWidth="1.75"
        />
        {/* Ridge point */}
        <circle className="schem-dot" cx="88" cy="32" r="3" />
        <line x1="88" y1="32" x2="88" y2="88" stroke="currentColor" opacity="0.16" strokeDasharray="2 2" strokeWidth="1" />
        <text className="schem-label" x="92" y="83">{t(LABELS.ridge, locale)}</text>
        {/* Decode & Prefill points */}
        <circle cx="52" cy="63.5" r="3.4" fill="var(--series-blue)" className="schem-pulse-hover" />
        <circle cx="122" cy="32" r="3.2" fill="var(--ink)" />
        <text className="schem-label" x="34" y="55">{t(LABELS.decode, locale)}</text>
        <text className="schem-label" x="111" y="25">{t(LABELS.prefill, locale)}</text>

        {/* Paged KV block table on right */}
        <text className="schem-label" x="180" y="16">{t(LABELS.kvBlocks, locale)}</text>
        <g transform="translate(180, 26)">
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3, 4, 5].map((c) => {
              const idx = r * 6 + c;
              const used = idx < 11;
              const shared = idx === 11 || idx === 12;
              const isKv = idx >= 13 && idx < 18;
              return (
                <rect
                  key={`${r}-${c}`}
                  x={c * 19}
                  y={r * 16}
                  width="15"
                  height="12"
                  rx="2.5"
                  className={
                    used
                      ? 'schem-kv-used'
                      : shared
                        ? 'schem-kv-shared'
                        : isKv
                          ? 'schem-kv-blue'
                          : 'schem-kv-free'
                  }
                />
              );
            }),
          )}
        </g>
      </svg>
    );
  }

  if (id === 'trace-diff') {
    return (
      <svg viewBox="0 0 320 112" className="schematic-svg" aria-hidden="true">
        <defs>
          <pattern id="dots-td" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="0.85" fill="currentColor" opacity="0.14" />
          </pattern>
        </defs>
        <rect width="320" height="112" fill="url(#dots-td)" />
        <text className="schem-label" x="22" y="17">{t(LABELS.before, locale)}</text>
        <text className="schem-label" x="22" y="69">{t(LABELS.after, locale)}</text>
        {/* Baseline flamegraph rows */}
        <rect className="schem-node" x="58" y="8" width="238" height="13" rx="3" />
        <rect className="schem-bar" x="62" y="25" width="70" height="12" rx="3" />
        <rect className="schem-node schem-node-active schem-rank-1" x="136" y="25" width="128" height="12" rx="3" />
        <rect className="schem-bar" x="268" y="25" width="24" height="12" rx="3" />
        <rect className="schem-bar schem-redact" x="142" y="41" width="90" height="10" rx="2.5" />
        <rect className="schem-bar" x="236" y="41" width="28" height="10" rx="2.5" />

        {/* Subtle divider */}
        <line x1="22" y1="57" x2="298" y2="57" stroke="currentColor" opacity="0.12" strokeDasharray="3 3" />

        {/* Candidate optimized rows */}
        <rect className="schem-node" x="58" y="62" width="150" height="13" rx="3" />
        <rect className="schem-bar" x="62" y="79" width="70" height="12" rx="3" />
        <rect className="schem-kv-blue schem-rank-2" x="136" y="79" width="44" height="12" rx="3" />
        <rect className="schem-bar" x="184" y="79" width="20" height="12" rx="3" />
        <rect className="schem-bar" x="140" y="95" width="36" height="9" rx="2.5" />
        {/* Saved delta bracket */}
        <line x1="208" y1="68" x2="296" y2="68" stroke="var(--status-green)" strokeWidth="1.25" strokeDasharray="3 2" />
        <line x1="296" y1="62" x2="296" y2="75" stroke="var(--status-green)" strokeWidth="1.25" />
        <text className="schem-label" x="252" y="85" textAnchor="middle" style={{ fill: 'var(--status-green)' }}>{t(LABELS.sample, locale)}</text>
      </svg>
    );
  }

  if (id === 'aegis-flow') {
    return (
      <svg viewBox="0 0 280 96" className="schematic-svg" aria-hidden="true">
        <defs>
          <pattern id="dots-aegis" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="0.9" fill="currentColor" opacity="0.16" />
          </pattern>
        </defs>
        <rect width="280" height="96" fill="url(#dots-aegis)" />
        <path className="schem-edge" d="M56 48 C84 48, 88 22, 118 22" />
        <path className="schem-edge" d="M56 48 L118 48" />
        <path className="schem-edge schem-edge-dashed" d="M56 48 C84 48, 88 74, 118 74" />
        <path className="schem-edge" d="M162 22 C192 22, 196 48, 224 48" />
        <path className="schem-edge" d="M162 48 L224 48" />
        <path className="schem-edge schem-edge-dashed" d="M162 74 C192 74, 196 48, 224 48" />
        <rect className="schem-node" x="20" y="36" width="36" height="24" rx="6" />
        <circle className="schem-dot" cx="38" cy="48" r="3" />
        <rect className="schem-node schem-node-active" x="118" y="10" width="44" height="24" rx="6" />
        <rect className="schem-bar-inv" x="127" y="20" width="26" height="4" rx="2" />
        <rect className="schem-node" x="118" y="36" width="44" height="24" rx="6" />
        <rect className="schem-bar" x="127" y="46" width="26" height="4" rx="2" />
        <rect className="schem-node schem-node-alt" x="118" y="62" width="44" height="24" rx="6" />
        <rect className="schem-bar" x="127" y="72" width="18" height="4" rx="2" />
        <rect className="schem-node" x="224" y="36" width="36" height="24" rx="6" />
        <path className="schem-check" d="M236 48 l4 4 l8 -8" />
      </svg>
    );
  }

  if (id === 'prism-rag') {
    return (
      <svg viewBox="0 0 280 96" className="schematic-svg" aria-hidden="true">
        <defs>
          <pattern id="dots-prism" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="0.9" fill="currentColor" opacity="0.16" />
          </pattern>
        </defs>
        <rect width="280" height="96" fill="url(#dots-prism)" />
        <text className="schem-label" x="28" y="22">BM25</text>
        <rect className="schem-node" x="28" y="29" width="60" height="13" rx="4" />
        <rect className="schem-node" x="28" y="47" width="48" height="13" rx="4" />
        <rect className="schem-node" x="28" y="65" width="36" height="13" rx="4" />
        <text className="schem-label" x="108" y="22">{t(LABELS.vector, locale)}</text>
        <rect className="schem-node" x="108" y="29" width="54" height="13" rx="4" />
        <rect className="schem-node" x="108" y="47" width="62" height="13" rx="4" />
        <rect className="schem-node" x="108" y="65" width="40" height="13" rx="4" />
        <path className="schem-edge" d="M178 48 L196 48 M191 43 L196 48 L191 53" />
        <text className="schem-label" x="206" y="22">RRF</text>
        <rect className="schem-node schem-node-active schem-rank-1" x="206" y="29" width="52" height="14" rx="4" />
        <rect className="schem-node schem-rank-2" x="206" y="47" width="44" height="13" rx="4" />
        <rect className="schem-node schem-rank-3" x="206" y="65" width="34" height="13" rx="4" />
      </svg>
    );
  }

  if (id === 'sentinel-eval') {
    return (
      <svg viewBox="0 0 280 96" className="schematic-svg" aria-hidden="true">
        <defs>
          <pattern id="dots-sentinel" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="0.9" fill="currentColor" opacity="0.16" />
          </pattern>
        </defs>
        <rect width="280" height="96" fill="url(#dots-sentinel)" />
        <rect className="schem-node" x="22" y="20" width="84" height="56" rx="7" />
        <rect className="schem-bar" x="32" y="32" width="42" height="5" rx="2" />
        <rect className="schem-bar schem-redact" x="32" y="44" width="60" height="7" rx="2" />
        <rect className="schem-bar" x="32" y="58" width="48" height="5" rx="2" />
        <path className="schem-edge" d="M106 48 L122 48" />
        <path
          className="schem-node schem-node-active"
          d="M140 24 L158 30 L158 47 C158 60 149 69 140 73 C131 69 122 60 122 47 L122 30 Z"
        />
        <path className="schem-check-inv" d="M133 48 l4.5 4.5 l9.5 -9.5" />
        <path className="schem-edge" d="M158 48 L174 48" />
        <rect className="schem-node" x="174" y="20" width="84" height="56" rx="7" />
        <rect className="schem-bar" x="184" y="32" width="42" height="5" rx="2" />
        <rect className="schem-bar-vault" x="184" y="44" width="50" height="7" rx="2" />
        <rect className="schem-bar" x="184" y="58" width="48" height="5" rx="2" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 280 96" className="schematic-svg" aria-hidden="true">
      <defs>
        <pattern id="dots-ws" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="0.9" fill="currentColor" opacity="0.16" />
        </pattern>
      </defs>
      <rect width="280" height="96" fill="url(#dots-ws)" />
      <rect className="schem-node" x="48" y="18" width="184" height="60" rx="8" />
      <circle cx="62" cy="30" r="2.2" fill="currentColor" opacity="0.3" />
      <circle cx="71" cy="30" r="2.2" fill="currentColor" opacity="0.3" />
      <circle cx="80" cy="30" r="2.2" fill="currentColor" opacity="0.3" />
      <line x1="48" y1="39" x2="232" y2="39" stroke="currentColor" opacity="0.12" />
      <rect className="schem-bar" x="62" y="49" width="66" height="6" rx="3" />
      <rect className="schem-bar" x="62" y="61" width="44" height="5" rx="2.5" opacity="0.5" />
      <rect className="schem-node schem-node-active" x="176" y="49" width="42" height="18" rx="5" />
      <text className="schem-label-inv" x="197" y="61" textAnchor="middle">TEAM F</text>
    </svg>
  );
};
