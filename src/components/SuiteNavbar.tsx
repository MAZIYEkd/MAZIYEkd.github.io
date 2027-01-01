import React, { useEffect, useState } from 'react';
import { ArrowLeft, Moon, Sun } from 'lucide-react';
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

function formatJapanTime(): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Tokyo',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '--:--';
  }
}

export const SuiteNavbar: React.FC<SuiteNavbarProps> = ({
  locale,
  onChangeLocale,
  theme,
  onToggleTheme,
}) => {
  const [clock, setClock] = useState<string>(() => formatJapanTime());
  const [progress, setProgress] = useState<number>(0);

  useEffect(() => {
    const id = window.setInterval(() => setClock(formatJapanTime()), 5000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      if (max <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (window.scrollY / max) * 100)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const projects = [...PROFILE_CONFIG.services, ...PROFILE_CONFIG.featuredTools, ...PROFILE_CONFIG.flagshipProjects].filter(
    (p) => p.studioUrl,
  );
  const themeLabel = t(theme === 'light' ? UI_COPY.actions.toDark : UI_COPY.actions.toLight, locale);

  return (
    <>
      <div className="scroll-progress-track no-print" aria-hidden="true">
        <div
          className="scroll-progress-fill"
          style={{ transform: `scaleX(${progress / 100})` }}
        />
      </div>

      <header className="minimal-topbar no-print">
        <div className="page-col minimal-topbar-inner">
          <div className="topbar-left">
            <a
              href={PROFILE_CONFIG.homeUrl}
              className="topbar-brand"
              title={t(UI_COPY.actions.backHome, locale)}
              aria-label={`${PROFILE_CONFIG.displayName}, ${t(UI_COPY.actions.backHome, locale)}`}
            >
              <ArrowLeft size={13} strokeWidth={1.8} aria-hidden="true" />
              <span className="topbar-name">{PROFILE_CONFIG.displayName}</span>
            </a>
            <span className="topbar-clock mono" title={t(PROFILE_CONFIG.locationLocalized, locale)}>
              {clock} JST
            </span>
          </div>

          <nav className="topbar-suite-links" aria-label={t(UI_COPY.commandPalette.groups.studios, locale)}>
            {projects.map((item) => (
              <a
                key={item.id}
                href={item.studioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="topbar-suite-link mono"
              >
                {item.name}
              </a>
            ))}
          </nav>

          <div className="topbar-controls">
            <div className="lang-segmented" role="group" aria-label={t(UI_COPY.actions.language, locale)}>
              {LOCALE_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  lang={opt.code === 'zh' ? 'zh-CN' : opt.code}
                  aria-pressed={locale === opt.code}
                  className={`lang-seg-btn ${locale === opt.code ? 'active' : ''}`}
                  onClick={() => onChangeLocale(opt.code)}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="topbar-theme-btn"
              onClick={onToggleTheme}
              aria-label={themeLabel}
              title={themeLabel}
            >
              {theme === 'light' ? <Moon size={13} strokeWidth={1.8} /> : <Sun size={13} strokeWidth={1.8} />}
            </button>
          </div>
        </div>
      </header>
    </>
  );
};
