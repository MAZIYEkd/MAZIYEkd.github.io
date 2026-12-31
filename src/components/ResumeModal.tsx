import React from 'react';
import { Printer, X } from 'lucide-react';
import { PROFILE_CONFIG, type Locale } from '../config/profile.config';
import { UI_COPY, t } from '../data/ui.i18n';

interface ResumeModalProps {
  isOpen: boolean;
  locale: Locale;
  onChangeLocale: (next: Locale) => void;
  onClose: () => void;
}

export const ResumeModal: React.FC<ResumeModalProps> = ({
  isOpen,
  locale,
  onChangeLocale,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop resume-print-container"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Printable 1-Page A4 Resume"
    >
      <div style={{ width: '100%', maxWidth: '860px' }}>
        {/* Screen-Only Toolbar (Hidden automatically during window.print()) */}
        <div
          className="no-print"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
            padding: '12px 16px',
            marginBottom: '12px',
            borderRadius: '11px',
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-strong)',
          }}
        >
          <span style={{ fontSize: '13px', fontWeight: 600 }}>
            {t(UI_COPY.resumeModal.toolbarTitle, locale)}
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div className="lang-switcher">
              {(['en', 'zh', 'ja'] as Locale[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  className={`lang-btn ${locale === code ? 'active' : ''}`}
                  onClick={() => onChangeLocale(code)}
                >
                  {code === 'en' ? 'EN' : code === 'zh' ? '中文' : '日本語'}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="btn-primary"
              style={{ padding: '7px 14px', fontSize: '12.5px' }}
              onClick={() => window.print()}
            >
              <Printer size={14} />
              <span>{t(UI_COPY.resumeModal.printButton, locale)}</span>
            </button>

            <button type="button" className="icon-btn" onClick={onClose}>
              <X size={14} />
              <span>Esc</span>
            </button>
          </div>
        </div>

        {/* Print-Perfect 1-Page A4 Sheet */}
        <article className="resume-sheet-a4">
          <header
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              borderBottom: '2px solid #0a0a0a',
              paddingBottom: '6px',
              marginBottom: '7px',
              gap: '12px',
            }}
          >
            <div>
              <h1>{t(PROFILE_CONFIG.localizedName, locale)}</h1>
              <div style={{ fontSize: '9.5pt', fontWeight: 600, color: '#27272a', marginTop: '2px' }}>
                {t(PROFILE_CONFIG.roleTitle, locale)}
              </div>
              <div style={{ fontSize: '8.4pt', color: '#52525b', marginTop: '1px' }}>
                {t(PROFILE_CONFIG.universityLocalized, locale)}
              </div>
            </div>

            <div
              className="mono"
              style={{
                textAlign: 'right',
                fontSize: '7.9pt',
                lineHeight: 1.45,
                color: '#27272a',
              }}
            >
              {PROFILE_CONFIG.email ? <div>{PROFILE_CONFIG.email}</div> : null}
              <div>github.com/{PROFILE_CONFIG.githubHandle}</div>
              <div>maziyekd.github.io</div>
              <div>{t(PROFILE_CONFIG.locationLocalized, locale)}</div>
            </div>
          </header>

          {/* Summary */}
          <section>
            <div className="resume-sec-title">
              {t(UI_COPY.resumeModal.sections.summary, locale)}
            </div>
            <p style={{ margin: '0 0 5px', fontSize: '8.2pt', color: '#27272a', lineHeight: 1.4 }}>
              {t(PROFILE_CONFIG.trilingualBio, locale)}
            </p>
          </section>

          {/* Featured Original Tools (Top 2 Flagship Projects) */}
          <section>
            <div className="resume-sec-title">
              {t(UI_COPY.resumeModal.sections.featured, locale)}
            </div>
            {PROFILE_CONFIG.featuredTools.map((tool) => (
              <div key={tool.id} style={{ marginBottom: '5px' }}>
                <div className="resume-item-head">
                  <span>
                    {tool.name} — {t(tool.category, locale)}
                  </span>
                  <span className="mono" style={{ fontSize: '7.7pt', fontWeight: 500, color: '#52525b' }}>
                    {tool.studioUrl.replace('https://', '')}
                  </span>
                </div>
                <ul className="resume-bullets" style={{ marginBottom: '3px' }}>
                  {tool.verifiedBullets[locale].map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          {/* Systems Lab */}
          <section>
            <div className="resume-sec-title">
              {t(UI_COPY.resumeModal.sections.flagship, locale)}
            </div>
            {PROFILE_CONFIG.flagshipProjects.map((proj) => (
              <div key={proj.id} style={{ marginBottom: '4px' }}>
                <div className="resume-item-head">
                  <span>
                    {proj.name} — {t(proj.category, locale)}{' '}
                    <span style={{ fontWeight: 500, fontSize: '7.7pt', color: '#52525b' }}>
                      ({t(proj.methodologyTag, locale)})
                    </span>
                  </span>
                  <span className="mono" style={{ fontSize: '7.6pt', fontWeight: 500, color: '#52525b' }}>
                    {proj.studioUrl.replace('https://', '')}
                  </span>
                </div>
                <ul className="resume-bullets" style={{ marginBottom: '2px' }}>
                  <li>{proj.verifiedBullets[locale].join(' ')}</li>
                </ul>
              </div>
            ))}
          </section>

          {/* Education */}
          <section>
            <div className="resume-sec-title">
              {t(UI_COPY.resumeModal.sections.education, locale)}
            </div>
            <div className="resume-item-head">
              <span>
                {t(PROFILE_CONFIG.timeline[0].org, locale)} —{' '}
                {t(PROFILE_CONFIG.timeline[0].role, locale)}
              </span>
              <span className="mono" style={{ fontSize: '8pt', fontWeight: 500, color: '#52525b' }}>
                {PROFILE_CONFIG.timeline[0].period} · {t(PROFILE_CONFIG.timeline[0].location, locale)}
              </span>
            </div>
          </section>

          {/* Workshop */}
          <section>
            <div className="resume-sec-title">
              {t(UI_COPY.resumeModal.sections.industry, locale)}
            </div>
            <div className="resume-item-head">
              <span>
                {t(PROFILE_CONFIG.timeline[1].org, locale)} —{' '}
                {t(PROFILE_CONFIG.timeline[1].role, locale)}
              </span>
              <span className="mono" style={{ fontSize: '7.7pt', fontWeight: 500, color: '#52525b' }}>
                github.com/{PROFILE_CONFIG.githubHandle}/tokyogas_workshop_F
              </span>
            </div>
            <ul className="resume-bullets">
              {PROFILE_CONFIG.timeline[1].bullets[locale].map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </section>

          {/* Technical Skills & Languages */}
          <section>
            <div className="resume-sec-title">
              {t(UI_COPY.resumeModal.sections.skills, locale)}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3px 14px', fontSize: '8.1pt' }}>
              {PROFILE_CONFIG.skillMatrix.map((grp) => (
                <div key={grp.id}>
                  <strong>{t(grp.category, locale)}:</strong> {grp.items.join(', ')}
                </div>
              ))}
              <div style={{ gridColumn: '1 / -1', marginTop: '2px' }}>
                <strong>
                  {locale === 'ja' ? '言語' : locale === 'zh' ? '语言' : 'Languages'}:
                </strong>{' '}
                {PROFILE_CONFIG.spokenLanguages
                  .map((l) => `${t(l.label, locale)} (${t(l.level, locale)})`)
                  .join(' · ')}
              </div>
            </div>
          </section>
        </article>
      </div>
    </div>
  );
};
