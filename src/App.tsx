import React, { useEffect, useState } from 'react';
import { PROFILE_CONFIG, type Locale } from './config/profile.config';
import type { EngineeringRfc } from './data/rfcs.data';
import { UI_COPY, t } from './data/ui.i18n';
import { guess } from './voyage/language';
import { SuiteNavbar } from './components/SuiteNavbar';
import { HeroSection } from './components/HeroSection';
import { FlagshipSystemsSection } from './components/FlagshipSystemsSection';
import { MiniKvWidget } from './components/MiniKvWidget';
import { ArchitectureBlueprint } from './components/ArchitectureBlueprint';
import { PipelineSimulator } from './components/PipelineSimulator';
import { RfcSection } from './components/RfcSection';
import { ProfileSkillsSection } from './components/ProfileSkillsSection';
import { FloatingDock } from './components/FloatingDock';
import { RfcReaderModal } from './components/RfcReaderModal';
import { CommandPalette } from './components/CommandPalette';
import { ResumeModal } from './components/ResumeModal';

const LOCALE_KEY = 'maziye_locale';
const THEME_KEY = 'maziye_theme_v3';
const HTML_LANG: Record<Locale, string> = { en: 'en', zh: 'zh-CN', ja: 'ja' };

/** Storage can be blocked by the browser. The page works without it. */
function remember(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* nothing to do */
  }
}
function savedTheme(): 'dark' | 'light' {
  try {
    return window.localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export const App: React.FC = () => {
  // Same rule and same storage key as the 3D home page, so the two pages agree.
  const [locale, setLocale] = useState<Locale>(() => guess().lang);
  const [theme, setTheme] = useState<'dark' | 'light'>(savedTheme);

  const [isCmdOpen, setIsCmdOpen] = useState(false);
  const [isResumeOpen, setIsResumeOpen] = useState(() => window.location.hash === '#resume');
  const [activeRfc, setActiveRfc] = useState<EngineeringRfc | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    remember(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('lang', HTML_LANG[locale]);
    document.title = t(UI_COPY.page.title, locale);
  }, [locale]);

  // Only a language picked by hand is stored, so the home page can still explain its guess.
  const changeLocale = (next: Locale) => {
    setLocale(next);
    remember(LOCALE_KEY, next);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCmdOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        if (isCmdOpen) setIsCmdOpen(false);
        else if (activeRfc) setActiveRfc(null);
        else if (isResumeOpen) setIsResumeOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCmdOpen, activeRfc, isResumeOpen]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  return (
    <>
      <div className="screen-only-shell">
        <SuiteNavbar
          locale={locale}
          onChangeLocale={changeLocale}
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenCommandPalette={() => setIsCmdOpen(true)}
          onOpenResume={() => setIsResumeOpen(true)}
        />

        <main className="editorial-main">
          <HeroSection
            locale={locale}
            onOpenResume={() => setIsResumeOpen(true)}
            onOpenCommandPalette={() => setIsCmdOpen(true)}
          />

          <FlagshipSystemsSection locale={locale} />

          <MiniKvWidget locale={locale} />

          <PipelineSimulator locale={locale} />

          <ArchitectureBlueprint locale={locale} />

          <RfcSection locale={locale} onSelectRfc={setActiveRfc} />

          <ProfileSkillsSection
            locale={locale}
            onOpenResume={() => setIsResumeOpen(true)}
          />
        </main>

        <footer className="minimal-footer no-print">
          <div className="page-col minimal-footer-inner">
            <span>
              © {new Date().getFullYear()} {PROFILE_CONFIG.displayName} ·{' '}
              <a
                href={PROFILE_CONFIG.githubProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline-link mono"
              >
                @{PROFILE_CONFIG.githubHandle}
              </a>{' '}
              ·{' '}
              <a href={PROFILE_CONFIG.homeUrl} className="underline-link">
                {t(UI_COPY.actions.home, locale)}
              </a>
            </span>
            <span className="footer-note">
              {locale === 'ja'
                ? '⌘K または Ctrl+K で検索と移動ができます。'
                : locale === 'zh'
                  ? '按 ⌘K 或 Ctrl+K 可以搜索和跳转。'
                  : 'Press ⌘K or Ctrl+K to search and jump.'}
            </span>
          </div>
        </footer>

        <FloatingDock
          locale={locale}
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenCommandPalette={() => setIsCmdOpen(true)}
          onOpenResume={() => setIsResumeOpen(true)}
        />
      </div>

      <RfcReaderModal
        rfc={activeRfc}
        locale={locale}
        onClose={() => setActiveRfc(null)}
      />

      <CommandPalette
        isOpen={isCmdOpen}
        locale={locale}
        onClose={() => setIsCmdOpen(false)}
        onChangeLocale={changeLocale}
        onToggleTheme={toggleTheme}
        onOpenResume={() => setIsResumeOpen(true)}
        onOpenRfc={(rfc) => setActiveRfc(rfc)}
      />

      <ResumeModal
        isOpen={isResumeOpen}
        locale={locale}
        onChangeLocale={changeLocale}
        onClose={() => setIsResumeOpen(false)}
      />
    </>
  );
};
