import React from 'react';

/**
 * Minimalist interactive monochrome SVG schematics for each project card.
 * Inspired by Vercel Geist / Excalidraw light engineering diagrams — zero neon glow.
 */
export const ProjectSchematic: React.FC<{ id: string }> = ({ id }) => {
  if (id === 'aegis-flow') {
    return (
      <svg viewBox="0 0 280 96" className="schematic-svg" aria-hidden="true">
        <defs>
          <pattern id="dots-aegis" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="0.9" fill="currentColor" opacity="0.16" />
          </pattern>
        </defs>
        <rect width="280" height="96" fill="url(#dots-aegis)" />
        {/* Edges */}
        <path className="schem-edge" d="M56 48 C84 48, 88 22, 118 22" />
        <path className="schem-edge" d="M56 48 L118 48" />
        <path className="schem-edge schem-edge-dashed" d="M56 48 C84 48, 88 74, 118 74" />
        <path className="schem-edge" d="M162 22 C192 22, 196 48, 224 48" />
        <path className="schem-edge" d="M162 48 L224 48" />
        <path className="schem-edge schem-edge-dashed" d="M162 74 C192 74, 196 48, 224 48" />
        {/* Nodes */}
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
        {/* Sparse column */}
        <text className="schem-label" x="28" y="22">BM25</text>
        <rect className="schem-node" x="28" y="29" width="60" height="13" rx="4" />
        <rect className="schem-node" x="28" y="47" width="48" height="13" rx="4" />
        <rect className="schem-node" x="28" y="65" width="36" height="13" rx="4" />
        {/* Dense column */}
        <text className="schem-label" x="108" y="22">VEC</text>
        <rect className="schem-node" x="108" y="29" width="54" height="13" rx="4" />
        <rect className="schem-node" x="108" y="47" width="62" height="13" rx="4" />
        <rect className="schem-node" x="108" y="65" width="40" height="13" rx="4" />
        {/* Arrow */}
        <path className="schem-edge" d="M178 48 L196 48 M191 43 L196 48 L191 53" />
        {/* Fused RRF */}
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
        {/* Raw payload card */}
        <rect className="schem-node" x="22" y="20" width="84" height="56" rx="7" />
        <rect className="schem-bar" x="32" y="32" width="42" height="5" rx="2" />
        <rect className="schem-bar schem-redact" x="32" y="44" width="60" height="7" rx="2" />
        <rect className="schem-bar" x="32" y="58" width="48" height="5" rx="2" />
        {/* Shield gate */}
        <path className="schem-edge" d="M106 48 L122 48" />
        <path
          className="schem-node schem-node-active"
          d="M140 24 L158 30 L158 47 C158 60 149 69 140 73 C131 69 122 60 122 47 L122 30 Z"
        />
        <path className="schem-check-inv" d="M133 48 l4.5 4.5 l9.5 -9.5" />
        <path className="schem-edge" d="M158 48 L174 48" />
        {/* Clean output card */}
        <rect className="schem-node" x="174" y="20" width="84" height="56" rx="7" />
        <rect className="schem-bar" x="184" y="32" width="42" height="5" rx="2" />
        <rect className="schem-bar-vault" x="184" y="44" width="50" height="7" rx="2" />
        <rect className="schem-bar" x="184" y="58" width="48" height="5" rx="2" />
      </svg>
    );
  }

  // tokyogas_workshop_F or default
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
