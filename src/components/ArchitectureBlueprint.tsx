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
            ? '3 つのプロジェクトのつながり'
            : locale === 'zh'
              ? '三个项目怎么配合'
              : 'How the three projects fit together'}
        </h2>
        <p className="editorial-lead">
          {locale === 'ja'
            ? '3 つは別々のリポジトリで、つなぐコードはまだありません。ここでは、つなぐ場合の順番に並べています。段階を選ぶと、設計の理由、該当するコード、測定結果を確認できます。'
            : locale === 'zh'
              ? '三个项目是各自独立的仓库，还没有代码把它们接起来，这里按我打算的连接顺序排列。点开一步，可以看设计理由、对应代码和测试结果。'
              : 'They are three separate repositories, and no code joins them yet. This is the order I would connect them in. Pick a step for the reasoning, the files and the test results.'}
        </p>

        {/* Clean connected horizontal flow nodes */}
        <div className="flow-rail" role="tablist" aria-label={locale === 'ja' ? '処理の段階' : locale === 'zh' ? '处理步骤' : 'Steps'}>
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
                  <span className="flow-sub">{t(stage.metricPill, locale)}</span>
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
              <div className="inspector-kicker">{activeStage.subsystemBadge}</div>
              <h3 className="inspector-title">{t(activeStage.title, locale)}</h3>
            </div>
            <div className="inspector-cta">
              {activeStage.studioUrl && (
                <a
                  href={activeStage.studioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bento-link bento-link-primary"
                >
                  <span>{locale === 'ja' ? 'デモ' : locale === 'zh' ? '演示' : 'Demo'}</span>
                  <ArrowUpRight size={13} />
                </a>
              )}
              <a
                href={activeStage.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bento-link"
              >
                <Github size={13} />
                <span>{locale === 'ja' ? 'コード' : locale === 'zh' ? '代码' : 'Code'}</span>
              </a>
              {activeStage.evidenceUrl && (
                <a
                  href={activeStage.evidenceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bento-link"
                >
                  <span>{t(UI_COPY.actions.evidence, locale)}</span>
                </a>
              )}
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
                <div className="note-label">
                  {locale === 'ja' ? '未解決の点' : locale === 'zh' ? '还没解决的' : 'Still unsolved'}
                </div>
                <p>{t(activeStage.gap, locale)}</p>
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

            {activeStage.benchmarks.length > 0 && (
              <div className="inspector-bars">
                <div className="note-label">{t(UI_COPY.blueprintSection.benchmarkComparison, locale)}</div>
                {activeStage.benchmarks.map((bm) => (
                  <div key={bm.id} className="tufte-bar-group">
                    <div className="tufte-bar-head">
                      <span>{t(bm.metricName, locale)}</span>
                      {bm.deltaBadge && (
                        <span
                          className="tufte-delta mono"
                          style={{
                            color: 'var(--ink-subtle)',
                            background: 'var(--bg-muted)',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {bm.deltaBadge}
                        </span>
                      )}
                    </div>
                    <div className="tufte-row">
                      <span className="tufte-lbl">{t(bm.oursLabel, locale)}</span>
                      <div className="tufte-track">
                        <div className="tufte-fill-ink" style={{ width: `${bm.oursPercent}%` }} />
                      </div>
                    </div>
                    <div className="tufte-row">
                      <span className="tufte-lbl muted">{t(bm.baselineLabel, locale)}</span>
                      <div className="tufte-track">
                        <div className="tufte-fill-gray" style={{ width: `${bm.baselinePercent}%` }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
