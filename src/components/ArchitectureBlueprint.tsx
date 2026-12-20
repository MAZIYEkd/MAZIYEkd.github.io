import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, Github } from 'lucide-react';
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
    <section id="blueprint" className="editorial-section">
      <div className="page-col">
        <h2 className="editorial-h2">
          {locale === 'ja'
            ? '全体の仕組み'
            : locale === 'zh'
              ? '整体怎么协作'
              : 'How the pieces fit'}
        </h2>
        <p className="editorial-lead">
          {locale === 'ja'
            ? '各ステージをクリックすると、設計上の判断・失敗モード・ベースラインとの比較が見られます。'
            : locale === 'zh'
              ? '点一下任意阶段，查看背后的取舍、常见踩坑、核心模块和对比数据。'
              : 'Click any stage to inspect the design trade-off, failure mode, modules, and comparison numbers.'}
        </p>

        {/* Clean connected horizontal flow nodes */}
        <div className="flow-rail" role="tablist" aria-label="Pipeline stages">
          {ARCHITECTURE_STAGES.map((stage, idx) => {
            const isSelected = stage.id === activeStage.id;
            return (
              <React.Fragment key={stage.id}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`flow-node ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedId(stage.id)}
                >
                  <span className="flow-step mono">{stage.stepNumber}</span>
                  <span className="flow-title">{t(stage.shortLabel, locale)}</span>
                  <span className="flow-sub mono">{stage.metricPill}</span>
                </button>
                {idx < ARCHITECTURE_STAGES.length - 1 && (
                  <span className="flow-connector" aria-hidden="true">
                    <ArrowRight size={13} />
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Calm white detail sheet */}
        <div className="inspector-sheet" role="tabpanel">
          <div className="inspector-top">
            <div>
              <div className="inspector-kicker mono">
                {activeStage.subsystemBadge} · {activeStage.metricPill}
              </div>
              <h3 className="inspector-title">{t(activeStage.title, locale)}</h3>
            </div>
            <div className="inspector-cta">
              <a
                href={activeStage.studioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bento-link bento-link-primary"
              >
                <span>{locale === 'ja' ? 'デモ' : locale === 'zh' ? '演示' : 'Demo'}</span>
                <ArrowUpRight size={13} />
              </a>
              <a
                href={activeStage.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bento-link"
              >
                <Github size={13} />
                <span>{locale === 'ja' ? 'コード' : locale === 'zh' ? '代码' : 'Code'}</span>
              </a>
            </div>
          </div>

          <div className="inspector-two-col">
            <div className="inspector-notes">
              <div className="note-block">
                <div className="note-label">{t(UI_COPY.blueprintSection.designRationale, locale)}</div>
                <p>{t(activeStage.rationale, locale)}</p>
              </div>
              <div className="note-block note-block-muted">
                <div className="note-label">{t(UI_COPY.blueprintSection.naiveFailure, locale)}</div>
                <p>{t(activeStage.naiveFailure, locale)}</p>
              </div>
              <div className="note-block">
                <div className="note-label">{t(UI_COPY.blueprintSection.coreModules, locale)}</div>
                <div className="mod-list">
                  {activeStage.modules.map((mod) => (
                    <div key={mod.path} className="mod-row">
                      <code className="mono">{mod.path}</code>
                      <span>{t(mod.role, locale)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="inspector-bars">
              <div className="note-label">{t(UI_COPY.blueprintSection.benchmarkComparison, locale)}</div>
              {activeStage.benchmarks.map((bm) => (
                <div key={bm.id} className="tufte-bar-group">
                  <div className="tufte-bar-head">
                    <span>{t(bm.metricName, locale)}</span>
                    <span className="tufte-delta mono">{bm.deltaBadge}</span>
                  </div>
                  <div className="tufte-row">
                    <span className="tufte-lbl">{bm.oursLabel}</span>
                    <div className="tufte-track">
                      <div
                        className="tufte-fill-ink"
                        style={{ width: `${Math.max(5, Math.min(100, bm.oursPercent))}%` }}
                      />
                    </div>
                  </div>
                  <div className="tufte-row">
                    <span className="tufte-lbl muted">{bm.baselineLabel}</span>
                    <div className="tufte-track">
                      <div
                        className="tufte-fill-gray"
                        style={{ width: `${Math.max(5, Math.min(100, bm.baselinePercent))}%` }}
                      />
                    </div>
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
