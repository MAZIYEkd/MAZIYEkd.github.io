import React from 'react';
import { Printer, X } from 'lucide-react';
import { PROFILE_CONFIG, type Locale, type Project } from '../config/profile.config';
import { UI_COPY, spokenLanguage, t } from '../data/ui.i18n';

interface ResumeModalProps {
  isOpen: boolean;
  locale: Locale;
  onChangeLocale: (next: Locale) => void;
  onClose: () => void;
}

const bare = (url: string) => url.replace('https://', '');

/** Name and category on the left, a link or a date on the right, details below. */
const ResumeEntry: React.FC<{ name: string; detail: string; side: string; bullets?: string[] }> = ({
  name,
  detail,
  side,
  bullets = [],
}) => (
  <div>
    <div className="resume-item-head">
      <span>
        {name}
        <span className="resume-item-role">{detail}</span>
      </span>
      <span className="resume-item-side">{side}</span>
    </div>
    {bullets.length > 0 && (
      <ul className="resume-bullets">
        {bullets.map((b) => (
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

  const [university, workshop] = PROFILE_CONFIG.timeline;
  const comma = locale === 'en' ? ', ' : '、';
  const colon = locale === 'en' ? ': ' : '：';
  /** One page has no room for every line, so each section picks the ones that say most. */
  const projectList = (projects: readonly Project[], from = 0, to?: number) =>
    projects.map((p) => (
      <ResumeEntry
        key={p.id}
        name={p.name}
        detail={t(p.category, locale)}
        side={bare(p.studioUrl ?? p.repoUrl)}
        bullets={p.resumeBullets[locale].slice(from, to)}
      />
    ));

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
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-strong)',
          }}
        >
          <span style={{ fontSize: '13px', fontWeight: 600 }}>
            {t(UI_COPY.resumeModal.toolbarTitle, locale)}
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div className="lang-switcher" role="group" aria-label={t(UI_COPY.actions.language, locale)}>
              {(['en', 'zh', 'ja'] as Locale[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  lang={code === 'zh' ? 'zh-CN' : code}
                  aria-pressed={locale === code}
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

            <button
              type="button"
              className="icon-btn"
              onClick={onClose}
              aria-label={t(UI_COPY.rfcSection.modalLabels.close, locale)}
            >
              <X size={14} />
              <span>Esc</span>
            </button>
          </div>
        </div>

        {/* One A4 page */}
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
              <div>{bare(PROFILE_CONFIG.siteUrl).replace('/', '')}</div>
              <div>{t(PROFILE_CONFIG.locationLocalized, locale)}</div>
            </div>
          </header>

          <section>
            <div className="resume-sec-title">{t(UI_COPY.resumeModal.sections.summary, locale)}</div>
            <p style={{ margin: '0 0 5px', fontSize: '8.4pt', color: '#27272a', lineHeight: 1.45 }}>
              {t(PROFILE_CONFIG.summary, locale)}
            </p>
          </section>

          <section>
            <div className="resume-sec-title">{t(UI_COPY.resumeModal.sections.services, locale)}</div>
            {projectList(PROFILE_CONFIG.services)}
          </section>

          <section>
            <div className="resume-sec-title">{t(UI_COPY.resumeModal.sections.featured, locale)}</div>
            {projectList(PROFILE_CONFIG.featuredTools, 0, 1)}
          </section>

          <section>
            <div className="resume-sec-title">{t(UI_COPY.resumeModal.sections.flagship, locale)}</div>
            {projectList(PROFILE_CONFIG.flagshipProjects, 1)}
          </section>

          {/* The projects are listed above, so the degree needs no bullets here. */}
          <section>
            <div className="resume-sec-title">{t(UI_COPY.resumeModal.sections.education, locale)}</div>
            <ResumeEntry
              name={t(university.org, locale)}
              detail={t(university.role, locale)}
              side={`${t(university.period, locale)}${comma}${t(university.location, locale)}`}
            />
          </section>

          <section>
            <div className="resume-sec-title">{t(UI_COPY.resumeModal.sections.workshop, locale)}</div>
            <ResumeEntry
              name={t(workshop.org, locale)}
              detail={t(workshop.role, locale)}
              side={bare(PROFILE_CONFIG.additionalPrototypes[0].repoUrl)}
              bullets={workshop.bullets[locale]}
            />
          </section>

          <section>
            <div className="resume-sec-title">{t(UI_COPY.resumeModal.sections.skills, locale)}</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3px 14px', fontSize: '8.3pt' }}>
              {PROFILE_CONFIG.skillMatrix.map((grp) => (
                <div key={grp.id}>
                  <strong>
                    {t(grp.category, locale)}
                    {colon}
                  </strong>
                  {grp.items[locale].join(comma)}
                </div>
              ))}
              <div style={{ gridColumn: '1 / -1', marginTop: '2px' }}>
                <strong>
                  {t(UI_COPY.resumeModal.sections.languages, locale)}
                  {colon}
                </strong>
                {PROFILE_CONFIG.spokenLanguages.map((l) => spokenLanguage(l, locale)).join(comma)}
              </div>
            </div>
          </section>
        </article>
      </div>
    </div>
  );
};
