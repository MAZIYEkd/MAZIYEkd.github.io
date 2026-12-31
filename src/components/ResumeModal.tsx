import React from 'react';
import { Printer, X } from 'lucide-react';
import { PROFILE_CONFIG, type Locale, type TimelineEntry } from '../config/profile.config';
import { UI_COPY, spokenLanguage, t } from '../data/ui.i18n';

interface ResumeModalProps {
  isOpen: boolean;
  locale: Locale;
  onChangeLocale: (next: Locale) => void;
  onClose: () => void;
}

const entriesOf = (kind: TimelineEntry['kind']) =>
  PROFILE_CONFIG.timeline.filter((entry) => entry.kind === kind);

/** Organisation and role on the left, dates on the right, details below. */
const ResumeEntry: React.FC<{ entry: TimelineEntry; locale: Locale; withDetails?: boolean }> = ({
  entry,
  locale,
  withDetails = true,
}) => (
  <div>
    <div className="resume-item-head">
      <span>
        {t(entry.org, locale)}
        <span className="resume-item-role">{t(entry.role, locale)}</span>
      </span>
      <span className="resume-item-side">{t(entry.period, locale)}</span>
    </div>
    {withDetails && (
      <ul className="resume-bullets">
        {entry.bullets[locale].map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
    )}
  </div>
);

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
      aria-label={t(UI_COPY.resumeModal.toolbarTitle, locale)}
    >
      <div style={{ width: '100%', maxWidth: '860px' }}>
        {/* Toolbar, hidden when printing */}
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

        {/* One A4 page */}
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
                {t(PROFILE_CONFIG.roleTitle, locale)}
              </div>
              <div style={{ fontSize: '8.7pt', color: '#334155', marginTop: '2px' }}>
                {t(PROFILE_CONFIG.universityLocalized, locale)}
                {locale === 'en' ? ', ' : locale === 'ja' ? '、' : '，'}
                {t(PROFILE_CONFIG.graduation, locale)}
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

          <section>
            <div className="resume-sec-title">{t(UI_COPY.resumeModal.sections.summary, locale)}</div>
            <p style={{ margin: '0 0 6px', color: '#1e293b' }}>{t(PROFILE_CONFIG.summary, locale)}</p>
          </section>

          <section>
            <div className="resume-sec-title">{t(UI_COPY.resumeModal.sections.experience, locale)}</div>
            {entriesOf('work').map((entry) => (
              <ResumeEntry key={entry.id} entry={entry} locale={locale} />
            ))}
          </section>

          {/* The prototypes are listed below, so the degree needs no bullets here. */}
          <section>
            <div className="resume-sec-title">{t(UI_COPY.resumeModal.sections.education, locale)}</div>
            {entriesOf('education').map((entry) => (
              <ResumeEntry key={entry.id} entry={entry} locale={locale} withDetails={false} />
            ))}
          </section>

          <section>
            <div className="resume-sec-title">{t(UI_COPY.resumeModal.sections.projects, locale)}</div>
            {PROFILE_CONFIG.projects.map((proj) => (
              <div key={proj.id}>
                <div className="resume-item-head">
                  <span>
                    {proj.name}
                    <span className="resume-item-role">{t(proj.category, locale)}</span>
                  </span>
                  <span className="resume-item-side">{proj.repoUrl.replace('https://', '')}</span>
                </div>
                <ul className="resume-bullets">
                  {proj.resumeBullets[locale].map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          <section>
            <div className="resume-sec-title">{t(UI_COPY.resumeModal.sections.workshop, locale)}</div>
            {entriesOf('workshop').map((entry) => (
              <ResumeEntry key={entry.id} entry={entry} locale={locale} />
            ))}
          </section>

          <section>
            <div className="resume-sec-title">{t(UI_COPY.resumeModal.sections.skills, locale)}</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 14px', fontSize: '8.6pt' }}>
              {PROFILE_CONFIG.skillMatrix.map((grp) => (
                <div key={grp.id}>
                  <strong>
                    {t(grp.category, locale)}
                    {locale === 'en' ? ': ' : '：'}
                  </strong>
                  {grp.items[locale].join(locale === 'en' ? ', ' : '、')}
                </div>
              ))}
              <div>
                <strong>
                  {t(UI_COPY.resumeModal.sections.languages, locale)}
                  {locale === 'en' ? ': ' : '：'}
                </strong>
                {PROFILE_CONFIG.spokenLanguages
                  .map((lang) => spokenLanguage(lang, locale))
                  .join(locale === 'en' ? ', ' : '、')}
              </div>
            </div>
          </section>
        </article>
      </div>
    </div>
  );
};
