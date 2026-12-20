import React, { useEffect, useState } from 'react';
import { PROFILE_CONFIG, type Locale } from '../config/profile.config';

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
      second: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '--:--:--';
  }
}

export const SuiteNavbar: React.FC<SuiteNavbarProps> = ({
  locale,
  onChangeLocale,
}) => {
  const [clock, setClock] = useState<string>(() => formatJapanTime());

  useEffect(() => {
    const id = window.setInterval(() => setClock(formatJapanTime()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <header className="minimal-topbar no-print">
      <div className="page-col minimal-topbar-inner">
        <a href={PROFILE_CONFIG.pagesRootUrl} className="topbar-brand">
          <span className="topbar-name">{PROFILE_CONFIG.displayName}</span>
          <span className="topbar-clock mono" title="Local time in Fukuoka / Tokyo (UTC+9)">
            <span className="clock-dot" aria-hidden="true" />
            {clock} JST
          </span>
        </a>

        <div className="lang-segmented" role="group" aria-label="Language switcher">
          {LOCALE_OPTIONS.map((opt) => (
            <button
              key={opt.code}
              type="button"
              className={`lang-seg-btn ${locale === opt.code ? 'active' : ''}`}
              onClick={() => onChangeLocale(opt.code)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
};
