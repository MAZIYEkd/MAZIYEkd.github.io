import React from 'react';
import { ArrowUpRight, CheckCircle2, Cpu, GitBranch } from 'lucide-react';
import { PROFILE_CONFIG, type Locale } from '../config/profile.config';
import { UI_COPY, t } from '../data/ui.i18n';

interface FlagshipSystemsSectionProps {
  locale: Locale;
}

export const FlagshipSystemsSection: React.FC<FlagshipSystemsSectionProps> = ({ locale }) => {
  return (
    <section id="systems" className="section-block">
      <div className="container-max">
        <div className="section-eyebrow mono">{t(UI_COPY.systemsSection.eyebrow, locale)}</div>
        <h2 className="section-title">{t(UI_COPY.systemsSection.title, locale)}</h2>
        <p className="section-subtitle">{t(UI_COPY.systemsSection.subtitle, locale)}</p>

        {/* 3 Flagship AI Infrastructure Cards */}
        <div className="flagship-grid">
          {PROFILE_CONFIG.flagshipProjects.map((proj) => (
            <article key={proj.id} className="flagship-card">
              <div>
                <div className="card-code-row">
                  <span className={`code-pill mono pill-${proj.accent}`}>{proj.codeName}</span>
                  <span className="test-status-chip mono">
                    <CheckCircle2 size={12} />
                    <span>{proj.testBadge}</span>
                  </span>
                </div>

                <h3 className="flagship-name">{proj.name}</h3>
                <div className="flagship-category">{t(proj.category, locale)}</div>
                <p className="flagship-summary">{t(proj.summary, locale)}</p>

                {/* 3 Headline Verified KPIs */}
                <div className="mini-metrics-strip">
                  {proj.headlineMetrics.map((m, idx) => (
                    <div key={idx}>
                      <div className={`mini-metric-val mono accent-text-${proj.accent}`}>
                        {m.value}
                      </div>
                      <div className="mini-metric-lbl">{t(m.label, locale)}</div>
                    </div>
                  ))}
                </div>

                {/* Verified Bullet Points */}
                <ul className="verified-list">
                  {proj.verifiedBullets[locale].map((bullet, idx) => (
                    <li key={idx}>{bullet}</li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="tag-row">
                  {proj.techStack.map((tech) => (
                    <span key={tech} className="tech-chip mono">
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="card-actions-row">
                  <a
                    href={proj.studioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card-btn-studio"
                  >
                    <span>{t(UI_COPY.actions.openLiveStudio, locale)}</span>
                  </a>
                  <a
                    href={proj.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card-btn-repo"
                  >
                    <GitBranch size={13} />
                    <span>{t(UI_COPY.actions.sourceAndCi, locale)}</span>
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Additional Industry Workshop Prototype (tokyogas_workshop_F) */}
        <div
          className="mono"
          style={{
            fontSize: '11px',
            fontWeight: 600,
            letterSpacing: '0.08em',
            color: 'var(--text-dim)',
            marginBottom: '10px',
          }}
        >
          {t(UI_COPY.systemsSection.prototypeHeader, locale)}
        </div>

        {PROFILE_CONFIG.additionalPrototypes.map((proto) => (
          <div key={proto.id} className="prototype-card">
            <div style={{ flex: '1 1 560px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '9px', marginBottom: '6px', flexWrap: 'wrap' }}>
                <span className="code-pill mono pill-violet">{t(proto.badge, locale)}</span>
                <span className="mono" style={{ fontSize: '12px', color: 'var(--accent-cyan)' }}>
                  {proto.name}
                </span>
              </div>
              <h3 style={{ margin: '0 0 6px', fontSize: '17px', fontWeight: 700 }}>
                {t(proto.title, locale)}
              </h3>
              <p style={{ margin: '0 0 10px', fontSize: '13.2px', color: 'var(--text-muted)', lineHeight: 1.56 }}>
                {t(proto.description, locale)}
              </p>
              <ul className="verified-list" style={{ marginBottom: '10px' }}>
                {proto.highlights[locale].map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {proto.techStack.map((tag) => (
                  <span key={tag} className="tech-chip mono">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <a
                href={proto.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary mono"
              >
                <Cpu size={14} style={{ color: 'var(--accent-violet)' }} />
                <span>{t(UI_COPY.actions.viewRepo, locale)}</span>
                <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
