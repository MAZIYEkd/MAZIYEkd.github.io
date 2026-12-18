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
      aria-label="Printable 1-Page A4 Engineering Resume"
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
            background: 'var(--bg-elevated)',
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
          {/* Header */}
          <header
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              borderBottom: '2px solid #0f172a',
              paddingBottom: '7px',
              marginBottom: '8px',
              gap: '12px',
            }}
          >
            <div>
              <h1>{t(PROFILE_CONFIG.localizedName, locale)}</h1>
              <div style={{ fontSize: '10pt', fontWeight: 600, color: '#1e293b', marginTop: '2px' }}>
                {t(PROFILE_CONFIG.roleTitle, locale)} · {t(PROFILE_CONFIG.availabilityPill, locale)}
              </div>
              <div style={{ fontSize: '8.7pt', color: '#334155', marginTop: '2px' }}>
                {t(PROFILE_CONFIG.universityLocalized, locale)}
              </div>
            </div>

            <div
              className="mono"
              style={{
                textAlign: 'right',
                fontSize: '8.2pt',
                lineHeight: 1.45,
                color: '#1e293b',
              }}
            >
              {PROFILE_CONFIG.email ? <div>{PROFILE_CONFIG.email}</div> : null}
              <div>github.com/{PROFILE_CONFIG.githubHandle}</div>
              <div>maziyekd.github.io</div>
              <div>{t(PROFILE_CONFIG.locationLocalized, locale)}</div>
            </div>
          </header>

          {/* Engineering Summary */}
          <section>
            <div className="resume-sec-title">
              {t(UI_COPY.resumeModal.sections.summary, locale)}
            </div>
            <p style={{ margin: '0 0 6px', color: '#1e293b' }}>
              {t(PROFILE_CONFIG.trilingualBio, locale)}
            </p>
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
              <span className="mono" style={{ fontSize: '8.4pt', fontWeight: 600 }}>
                {PROFILE_CONFIG.timeline[0].period} | {t(PROFILE_CONFIG.timeline[0].location, locale)}
              </span>
            </div>
            <ul className="resume-bullets">
              {PROFILE_CONFIG.timeline[0].bullets[locale].map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </section>

          {/* Flagship AI Infrastructure Projects */}
          <section>
            <div className="resume-sec-title">
              {t(UI_COPY.resumeModal.sections.flagship, locale)}
            </div>
            {PROFILE_CONFIG.flagshipProjects.map((proj) => (
              <div key={proj.id} style={{ marginBottom: '6px' }}>
                <div className="resume-item-head">
                  <span>
                    {proj.name} — {t(proj.category, locale)}
                  </span>
                  <span className="mono" style={{ fontSize: '8pt', fontWeight: 500, color: '#334155' }}>
                    {proj.studioUrl.replace('https://', '')}
                  </span>
                </div>
                <ul className="resume-bullets" style={{ marginBottom: '4px' }}>
                  {proj.verifiedBullets[locale].map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          {/* Industry Workshop */}
          <section>
            <div className="resume-sec-title">
              {t(UI_COPY.resumeModal.sections.industry, locale)}
            </div>
            <div className="resume-item-head">
              <span>
                {t(PROFILE_CONFIG.timeline[1].org, locale)} —{' '}
                {t(PROFILE_CONFIG.timeline[1].role, locale)}
              </span>
              <span className="mono" style={{ fontSize: '8.2pt', fontWeight: 500 }}>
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
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 14px', fontSize: '8.6pt' }}>
              {PROFILE_CONFIG.skillMatrix.map((grp) => (
                <div key={grp.id}>
                  <strong>{t(grp.category, locale)}:</strong> {grp.items.join(', ')}
                </div>
              ))}
              <div style={{ gridColumn: '1 / -1', marginTop: '2px' }}>
                <strong>
                  {locale === 'ja' ? '言語スキル' : locale === 'zh' ? '语言能力' : 'Languages'}:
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
