import React from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Command,
  FileText,
  GraduationCap,
  Layers,
  MapPin,
  Terminal,
} from 'lucide-react';
import { PROFILE_CONFIG, type Locale } from '../config/profile.config';
import { UI_COPY, t } from '../data/ui.i18n';

interface HeroSectionProps {
  locale: Locale;
  onOpenResume: () => void;
  onOpenCommandPalette: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  locale,
  onOpenResume,
  onOpenCommandPalette,
}) => {
  return (
    <section className="hero-section">
      <div className="container-max">
        {/* Status & Identity Chips */}
        <div className="hero-badges-row">
          <span className="availability-pill">
            <span className="pulse-dot" />
            <span>{t(PROFILE_CONFIG.availabilityPill, locale)}</span>
          </span>

          <span className="identity-chip">
            <GraduationCap size={13.5} style={{ color: 'var(--accent-cyan)' }} />
            <span>{t(PROFILE_CONFIG.universityLocalized, locale)}</span>
          </span>

          <span className="identity-chip">
            <MapPin size={13} style={{ color: 'var(--accent-amber)' }} />
            <span>{t(PROFILE_CONFIG.locationLocalized, locale)}</span>
          </span>

          {PROFILE_CONFIG.alternateHandle && (
            <span className="identity-chip mono">
              <Terminal size={12.5} style={{ color: 'var(--accent-violet)' }} />
              <span>
                @{PROFILE_CONFIG.githubHandle} ({t(UI_COPY.hero.aliasPrefix, locale)}:{' '}
                {PROFILE_CONFIG.alternateHandle})
              </span>
            </span>
          )}
        </div>

        {/* Role & Technical Thesis Headline */}
        <div className="hero-role-line">
          <span>{t(PROFILE_CONFIG.localizedName, locale)}</span>
          <span style={{ color: 'var(--text-dim)' }}>·</span>
          <span>{t(PROFILE_CONFIG.roleTitle, locale)}</span>
        </div>

        <h1 className="hero-title">{t(PROFILE_CONFIG.heroHeadline, locale)}</h1>

        <p className="hero-bio">{t(PROFILE_CONFIG.trilingualBio, locale)}</p>

        {/* Primary & Secondary CTAs */}
        <div className="hero-cta-row">
          <a href="#systems" className="btn-primary">
            <Layers size={15} />
            <span>{t(UI_COPY.actions.launchStudios, locale)}</span>
          </a>

          <button type="button" className="btn-secondary" onClick={onOpenResume}>
            <FileText size={15} style={{ color: 'var(--accent-cyan)' }} />
            <span>{t(UI_COPY.actions.printableResume, locale)}</span>
          </button>

          <a
            href={PROFILE_CONFIG.githubProfileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary mono"
          >
            <span>GitHub @{PROFILE_CONFIG.githubHandle}</span>
            <ArrowUpRight size={14} />
          </a>

          <button
            type="button"
            className="btn-secondary mono"
            onClick={onOpenCommandPalette}
            aria-label="Open Command Palette"
          >
            <Command size={14} style={{ color: 'var(--accent-violet)' }} />
            <span>⌘K</span>
            <span className="kbd-badge">Ctrl+K</span>
          </button>
        </div>

        {/* Verified Telemetry Ribbon */}
        <div className="telemetry-ribbon-caption mono">
          <CheckCircle2 size={13} style={{ color: 'var(--accent-emerald)' }} />
          <span>{t(UI_COPY.hero.telemetryRibbonTitle, locale)}</span>
        </div>

        <div className="telemetry-grid">
          {PROFILE_CONFIG.verifiedTelemetry.map((card) => (
            <div key={card.id} className="telemetry-card">
              <div className="telemetry-top">
                <span className={`telemetry-value mono accent-text-${card.accent}`}>
                  {card.value}
                </span>
                <span className="telemetry-badge mono">{card.unitBadge}</span>
              </div>
              <div className="telemetry-label">{t(card.label, locale)}</div>
              <div className="telemetry-detail">{t(card.detail, locale)}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
