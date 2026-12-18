import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Code2,
  GitBranch,
  ShieldCheck,
} from 'lucide-react';
import type { Locale } from '../config/profile.config';
import { ARCHITECTURE_STAGES, type ArchitectureStage } from '../data/architecture.data';
import { UI_COPY, t } from '../data/ui.i18n';

interface ArchitectureBlueprintProps {
  locale: Locale;
}

export const ArchitectureBlueprint: React.FC<ArchitectureBlueprintProps> = ({ locale }) => {
  const [selectedId, setSelectedId] = useState<ArchitectureStage['id']>('aegis-dag');

  const activeStage =
    ARCHITECTURE_STAGES.find((s) => s.id === selectedId) ?? ARCHITECTURE_STAGES[0];

  return (
    <section id="blueprint" className="section-block">
      <div className="container-max">
        <div className="section-eyebrow mono">{t(UI_COPY.blueprintSection.eyebrow, locale)}</div>
        <h2 className="section-title">{t(UI_COPY.blueprintSection.title, locale)}</h2>
        <p className="section-subtitle">{t(UI_COPY.blueprintSection.subtitle, locale)}</p>

        {/* Clickable 5-Node End-to-End Pipeline */}
        <div className="pipeline-nodes-row" role="tablist" aria-label="AI Stack Pipeline Stages">
          {ARCHITECTURE_STAGES.map((stage, idx) => {
            const isSelected = stage.id === activeStage.id;
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`pipeline-node-btn ${isSelected ? 'selected' : ''}`}
                onClick={() => setSelectedId(stage.id)}
              >
                <div className="node-step-row mono">
                  <span>
                    STAGE {stage.stepNumber} · {stage.subsystemBadge}
                  </span>
                  {idx < ARCHITECTURE_STAGES.length - 1 && (
                    <ArrowRight size={13} style={{ color: 'var(--accent-cyan)' }} />
                  )}
                </div>
                <div className="node-short-title">{t(stage.shortLabel, locale)}</div>
                <span className="node-metric-tag mono">{stage.metricPill}</span>
              </button>
            );
          })}
        </div>

        {/* Subsystem Trade-Off & Benchmark Inspector */}
        <div className="blueprint-inspector" role="tabpanel">
          <div className="inspector-header">
            <div>
              <div
                className="mono"
                style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  color: 'var(--accent-cyan)',
                  marginBottom: '4px',
                }}
              >
                STAGE {activeStage.stepNumber} · {activeStage.subsystemBadge} ·{' '}
                {activeStage.metricPill}
              </div>
              <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 700 }}>
                {t(activeStage.title, locale)}
              </h3>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <a
                href={activeStage.studioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="card-btn-studio"
                style={{ flex: 'none', padding: '8px 15px' }}
              >
                <span>{t(UI_COPY.actions.openLiveStudio, locale)}</span>
              </a>
              <a
                href={activeStage.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="card-btn-repo"
                style={{ padding: '8px 14px' }}
              >
                <GitBranch size={13.5} />
                <span>{t(UI_COPY.actions.sourceAndCi, locale)}</span>
              </a>
            </div>
          </div>

          <div className="inspector-grid">
            {/* Left Column: Architecture Trade-offs + Core Python/TS Modules */}
            <div>
              <div className="tradeoff-box rationale">
                <div className="box-heading" style={{ color: 'var(--accent-emerald)' }}>
                  <ShieldCheck size={14} />
                  <span>{t(UI_COPY.blueprintSection.designRationale, locale)}</span>
                </div>
                <div style={{ fontSize: '13.3px', lineHeight: 1.58, color: 'var(--text-secondary)' }}>
                  {t(activeStage.rationale, locale)}
                </div>
              </div>

              <div className="tradeoff-box failure">
                <div className="box-heading" style={{ color: 'var(--accent-rose)' }}>
                  <AlertTriangle size={14} />
                  <span>{t(UI_COPY.blueprintSection.naiveFailure, locale)}</span>
                </div>
                <div style={{ fontSize: '13.2px', lineHeight: 1.56, color: 'var(--text-muted)' }}>
                  {t(activeStage.naiveFailure, locale)}
                </div>
              </div>

              <div style={{ marginTop: '16px' }}>
                <div
                  className="box-heading"
                  style={{ color: 'var(--text-muted)', marginBottom: '8px' }}
                >
                  <Code2 size={14} style={{ color: 'var(--accent-cyan)' }} />
                  <span>{t(UI_COPY.blueprintSection.coreModules, locale)}</span>
                </div>
                {activeStage.modules.map((mod) => (
                  <div key={mod.path} className="module-item">
                    <div
                      className="mono"
                      style={{
                        fontSize: '12px',
                        fontWeight: 600,
                        color: 'var(--accent-cyan)',
                        marginBottom: '2px',
                      }}
                    >
                      {mod.path}
                    </div>
                    <div style={{ fontSize: '12.2px', color: 'var(--text-muted)' }}>
                      {t(mod.role, locale)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Visual Benchmark Comparison Bars */}
            <div
              style={{
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '12px',
                padding: '18px',
              }}
            >
              <div
                className="box-heading"
                style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}
              >
                <BarChart3 size={14} style={{ color: 'var(--accent-emerald)' }} />
                <span>{t(UI_COPY.blueprintSection.benchmarkComparison, locale)}</span>
              </div>

              {activeStage.benchmarks.map((bm) => (
                <div key={bm.id} className="bar-group">
                  <div className="bar-header">
                    <span>{t(bm.metricName, locale)}</span>
                    <span className="code-pill mono pill-emerald">{bm.deltaBadge}</span>
                  </div>

                  {/* Ours */}
                  <div className="bar-caption-row">
                    <span
                      style={{
                        fontWeight: 600,
                        color: 'var(--text-primary)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                      }}
                    >
                      <CheckCircle2 size={12} style={{ color: 'var(--accent-emerald)' }} />
                      {bm.oursLabel}
                    </span>
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill-ours"
                      style={{ width: `${Math.max(4, Math.min(100, bm.oursPercent))}%` }}
                    />
                  </div>

                  {/* Baseline */}
                  <div className="bar-caption-row" style={{ marginTop: '6px' }}>
                    <span>{bm.baselineLabel}</span>
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill-base"
                      style={{ width: `${Math.max(4, Math.min(100, bm.baselinePercent))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
