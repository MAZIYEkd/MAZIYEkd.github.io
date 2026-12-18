import React from 'react';
import { Command, FileText, Moon, Sun, ExternalLink } from 'lucide-react';
import { PROFILE_CONFIG, type Locale } from '../config/profile.config';
import { UI_COPY, t } from '../data/ui.i18n';

interface SuiteNavbarProps {
  locale: Locale;
  onChangeLocale: (next: Locale) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenCommandPalette: () => void;
  onOpenResume: () => void;
}

const LOCALE_OPTIONS: { code: Locale; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'zh', label: '中文' },
  { code: 'ja', label: '日本語' },
];

export const SuiteNavbar: React.FC<SuiteNavbarProps> = ({
  locale,
  onChangeLocale,
  theme,
  onToggleTheme,
  onOpenCommandPalette,
  onOpenResume,
}) => {
  return (
    <header className="suite-header no-print">
      <div className="container-max suite-topbar">
        {/* Author Identity Cluster */}
        <a href={PROFILE_CONFIG.pagesRootUrl} className="author-cluster">
          <span className="author-monogram mono">MZ</span>
          <div className="author-meta">
            <div className="author-name-row">
              <span>{PROFILE_CONFIG.displayName}</span>
              <span className="author-handle mono">@{PROFILE_CONFIG.githubHandle}</span>
            </div>
            <span className="author-sub">
              {locale === 'ja'
                ? '九州大学大学院 修士課程 · AI Systems'
                : locale === 'zh'
                  ? '九州大学 硕士 · AI 系统工程'
                  : 'M.S. @ Kyushu University · AI Systems'}
            </span>
          </div>
        </a>

        {/* Unified Cross-Suite Navigation Links */}
        <nav className="suite-links-strip" aria-label="Cross-Suite Navigation">
          {PROFILE_CONFIG.suiteLinks.map((item) => (
            <a
              key={item.id}
              href={item.url}
              className={`suite-pill ${item.active ? 'active' : ''}`}
              target={item.active ? undefined : '_blank'}
              rel={item.active ? undefined : 'noopener noreferrer'}
            >
              <span>{t(item.label, locale)}</span>
              {!item.active && <ExternalLink size={11} style={{ opacity: 0.7 }} />}
            </a>
          ))}
        </nav>

        {/* Trilingual Switcher + Resume + ⌘K + Theme */}
        <div className="header-controls">
          <div className="lang-switcher" role="group" aria-label="Language Switcher">
            {LOCALE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                className={`lang-btn ${locale === opt.code ? 'active' : ''}`}
                onClick={() => onChangeLocale(opt.code)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onOpenResume}
            title={t(UI_COPY.actions.printableResume, locale)}
          >
            <FileText size={13.5} />
            <span>{t(UI_COPY.actions.resumeShort, locale)}</span>
          </button>

          <button
            type="button"
            className="icon-btn mono"
            onClick={onOpenCommandPalette}
            title={t(UI_COPY.actions.commandPaletteHint, locale)}
          >
            <Command size={12.5} />
            <span>⌘K</span>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark'
                ? t(UI_COPY.actions.themeToggleDark, locale)
                : t(UI_COPY.actions.themeToggleLight, locale)
            }
            title={
              theme === 'dark'
                ? t(UI_COPY.actions.themeToggleDark, locale)
                : t(UI_COPY.actions.themeToggleLight, locale)
            }
          >
            {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
          </button>
        </div>
      </div>

      {/* In-Page Architecture Sub-Navigation */}
      <div className="subnav-bar">
        <div className="container-max subnav-inner">
          <div className="subnav-links">
            <a href="#systems" className="subnav-link">
              {t(UI_COPY.navSections.systems, locale)}
            </a>
            <a href="#blueprint" className="subnav-link">
              {t(UI_COPY.navSections.architecture, locale)}
            </a>
            <a href="#live-simulator" className="subnav-link">
              {t(UI_COPY.navSections.simulator, locale)}
            </a>
            <a href="#engineering-rfcs" className="subnav-link">
              {t(UI_COPY.navSections.rfcs, locale)}
            </a>
            <a href="#profile-skills" className="subnav-link">
              {t(UI_COPY.navSections.profile, locale)}
            </a>
          </div>
          <span className="mono" style={{ fontSize: '11px', color: 'var(--text-dim)', whiteSpace: 'nowrap' }}>
            {t(UI_COPY.suiteHeaderTag, locale)} · {PROFILE_CONFIG.location}
          </span>
        </div>
      </div>
    </header>
  );
};
