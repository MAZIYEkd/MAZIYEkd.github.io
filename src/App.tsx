import React, { useEffect, useState } from 'react';
import { PROFILE_CONFIG, type Locale } from './config/profile.config';
import type { EngineeringRfc } from './data/rfcs.data';
import { SuiteNavbar } from './components/SuiteNavbar';
import { HeroSection } from './components/HeroSection';
import { FlagshipSystemsSection } from './components/FlagshipSystemsSection';
import { ArchitectureBlueprint } from './components/ArchitectureBlueprint';
import { PipelineSimulator } from './components/PipelineSimulator';
import { RfcSection } from './components/RfcSection';
import { ProfileSkillsSection } from './components/ProfileSkillsSection';
import { RfcReaderModal } from './components/RfcReaderModal';
import { CommandPalette } from './components/CommandPalette';
import { ResumeModal } from './components/ResumeModal';

export const App: React.FC = () => {
  const [locale, setLocale] = useState<Locale>(() => {
    const saved = window.localStorage.getItem('maziye_locale');
    if (saved === 'en' || saved === 'zh' || saved === 'ja') return saved;
    return 'en';
  });

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = window.localStorage.getItem('maziye_theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  const [isCmdOpen, setIsCmdOpen] = useState(false);
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [activeRfc, setActiveRfc] = useState<EngineeringRfc | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem('maziye_theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('lang', locale);
    window.localStorage.setItem('maziye_locale', locale);
  }, [locale]);

  // Global ⌘K / Ctrl+K and Escape Keyboard Shortcuts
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

        <main>
          <HeroSection
            locale={locale}
            onOpenResume={() => setIsResumeOpen(true)}
            onOpenCommandPalette={() => setIsCmdOpen(true)}
          />

          <FlagshipSystemsSection locale={locale} />

          <ArchitectureBlueprint locale={locale} />

          <PipelineSimulator locale={locale} />

          <RfcSection locale={locale} onSelectRfc={setActiveRfc} />

          <ProfileSkillsSection
            locale={locale}
            onOpenResume={() => setIsResumeOpen(true)}
          />
        </main>

        <footer
          className="no-print"
          style={{
            borderTop: '1px solid var(--border-subtle)',
            padding: '28px 0 40px',
            background: 'var(--bg-elevated)',
          }}
        >
          <div
            className="container-max"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px',
              flexWrap: 'wrap',
              fontSize: '12.5px',
              color: 'var(--text-muted)',
            }}
          >
            <div>
              <strong style={{ color: 'var(--text-primary)' }}>{PROFILE_CONFIG.displayName}</strong>{' '}
              <span className="mono" style={{ color: 'var(--accent-cyan)' }}>
                (@{PROFILE_CONFIG.githubHandle}
                {PROFILE_CONFIG.alternateHandle ? ` · ${PROFILE_CONFIG.alternateHandle}` : ''})
              </span>{' '}
              — {PROFILE_CONFIG.university}
            </div>

            <div className="mono" style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              {PROFILE_CONFIG.suiteLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target={link.active ? undefined : '_blank'}
                  rel={link.active ? undefined : 'noopener noreferrer'}
                  style={{ color: link.active ? 'var(--accent-cyan)' : 'var(--text-muted)' }}
                >
                  {link.label[locale]}
                </a>
              ))}
            </div>
          </div>
        </footer>
      </div>

      {/* Deep Technical RFC Reader Modal */}
      <RfcReaderModal
        rfc={activeRfc}
        locale={locale}
        onClose={() => setActiveRfc(null)}
      />

      {/* ⌘K / Ctrl+K Global Command Palette */}
      <CommandPalette
        isOpen={isCmdOpen}
        locale={locale}
        onClose={() => setIsCmdOpen(false)}
        onChangeLocale={setLocale}
        onToggleTheme={toggleTheme}
        onOpenResume={() => setIsResumeOpen(true)}
        onOpenRfc={(rfc) => setActiveRfc(rfc)}
      />

      {/* Print-Perfect 1-Page A4 Engineering Resume Modal */}
      <ResumeModal
        isOpen={isResumeOpen}
        locale={locale}
        onChangeLocale={setLocale}
        onClose={() => setIsResumeOpen(false)}
      />
    </>
  );
};
