import React, { useEffect, useState } from 'react';
import { PROFILE_CONFIG, type Locale } from './config/profile.config';
import type { EngineeringRfc } from './data/rfcs.data';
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

export const App: React.FC = () => {
  const [locale, setLocale] = useState<Locale>(() => {
    const saved = window.localStorage.getItem('maziye_locale');
    if (saved === 'en' || saved === 'zh' || saved === 'ja') return saved;
    const nav = navigator.language.toLowerCase();
    if (nav.startsWith('zh')) return 'zh';
    if (nav.startsWith('ja')) return 'ja';
    return 'en';
  });

  // Fresh storage key ensures returning visitors immediately get pure white #FFFFFF
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = window.localStorage.getItem('maziye_theme_v3');
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [isCmdOpen, setIsCmdOpen] = useState(false);
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [activeRfc, setActiveRfc] = useState<EngineeringRfc | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem('maziye_theme_v3', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('lang', locale);
    window.localStorage.setItem('maziye_locale', locale);
  }, [locale]);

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
          onChangeLocale={setLocale}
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
              </a>
            </span>
            <span className="footer-note">
              {locale === 'ja'
                ? '⌘K で検索、下のドックで移動できます。'
                : locale === 'zh'
                  ? '按 ⌘K 快捷跳转，或点击底部 Dock。'
                  : 'Press ⌘K to jump anywhere, or use the dock below.'}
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
        onChangeLocale={setLocale}
        onToggleTheme={toggleTheme}
        onOpenResume={() => setIsResumeOpen(true)}
        onOpenRfc={(rfc) => setActiveRfc(rfc)}
      />

      <ResumeModal
        isOpen={isResumeOpen}
        locale={locale}
        onChangeLocale={setLocale}
        onClose={() => setIsResumeOpen(false)}
      />
    </>
  );
};
