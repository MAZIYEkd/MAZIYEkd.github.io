import React from 'react';
import {
  FileCode2,
  Globe2,
  GraduationCap,
  Mail,
  Sliders,
  ArrowUpRight,
} from 'lucide-react';
import { PROFILE_CONFIG, type Locale } from '../config/profile.config';
import { UI_COPY, t } from '../data/ui.i18n';

interface ProfileSkillsSectionProps {
  locale: Locale;
  onOpenResume: () => void;
}

export const ProfileSkillsSection: React.FC<ProfileSkillsSectionProps> = ({
  locale,
  onOpenResume,
}) => {
  return (
    <section id="profile-skills" className="section-block">
      <div className="container-max">
        <div className="section-eyebrow mono">{t(UI_COPY.profileSection.eyebrow, locale)}</div>
        <h2 className="section-title">{t(UI_COPY.profileSection.title, locale)}</h2>

        {/* 4-Domain Technical Skill Matrix */}
        <div className="skills-grid" style={{ marginTop: '24px' }}>
          {PROFILE_CONFIG.skillMatrix.map((group) => (
            <div key={group.id} className="skill-card">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '15px',
                  fontWeight: 700,
                  marginBottom: '6px',
                }}
              >
                <Sliders size={14} style={{ color: 'var(--accent-cyan)' }} />
                <span>{t(group.category, locale)}</span>
              </div>
              <p
                style={{
                  margin: '0 0 12px',
                  fontSize: '12.5px',
                  color: 'var(--text-muted)',
                  lineHeight: 1.5,
                }}
              >
                {t(group.note, locale)}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {group.items.map((item) => (
                  <span key={item} className="tech-chip mono">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Academic & Industry Timeline + Trilingual Communication & Config Callout */}
        <div className="profile-columns">
          <div className="timeline-card">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '15.5px',
                fontWeight: 700,
                marginBottom: '16px',
              }}
            >
              <GraduationCap size={17} style={{ color: 'var(--accent-cyan)' }} />
              <span>{t(UI_COPY.profileSection.timelineHeading, locale)}</span>
            </div>

            {PROFILE_CONFIG.timeline.map((entry, idx) => (
              <div
                key={idx}
                style={{
                  paddingBottom: idx < PROFILE_CONFIG.timeline.length - 1 ? '16px' : 0,
                  marginBottom: idx < PROFILE_CONFIG.timeline.length - 1 ? '16px' : 0,
                  borderBottom:
                    idx < PROFILE_CONFIG.timeline.length - 1
                      ? '1px solid var(--border-subtle)'
                      : 'none',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    gap: '10px',
                    flexWrap: 'wrap',
                    marginBottom: '3px',
                  }}
                >
                  <span style={{ fontSize: '15px', fontWeight: 700 }}>{t(entry.org, locale)}</span>
                  <span className="mono" style={{ fontSize: '11.5px', color: 'var(--accent-cyan)' }}>
                    {entry.period} · {t(entry.location, locale)}
                  </span>
                </div>
                <div
                  style={{
                    fontSize: '13px',
                    fontWeight: 600,
                    color: 'var(--text-secondary)',
                    marginBottom: '8px',
                  }}
                >
                  {t(entry.role, locale)}
                </div>
                <ul className="verified-list" style={{ marginBottom: 0 }}>
                  {entry.bullets[locale].map((b, bIdx) => (
                    <li key={bIdx}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Trilingual Communication */}
            <div className="timeline-card">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '15px',
                  fontWeight: 700,
                  marginBottom: '12px',
                }}
              >
                <Globe2 size={16} style={{ color: 'var(--accent-emerald)' }} />
                <span>{t(UI_COPY.profileSection.languagesHeading, locale)}</span>
              </div>

              {PROFILE_CONFIG.spokenLanguages.map((lang) => (
                <div
                  key={lang.code}
                  style={{
                    padding: '8px 10px',
                    borderRadius: '8px',
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-subtle)',
                    marginBottom: '8px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', fontWeight: 700 }}>
                    <span>{t(lang.label, locale)}</span>
                    <span className="mono" style={{ color: 'var(--accent-cyan)' }}>
                      {lang.code}
                    </span>
                  </div>
                  <div style={{ fontSize: '11.8px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {t(lang.level, locale)}
                  </div>
                </div>
              ))}
            </div>

            {/* Single-File Identity Switch Architecture Note */}
            <div className="timeline-card">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '13.5px',
                  fontWeight: 700,
                  marginBottom: '6px',
                  color: 'var(--accent-amber)',
                }}
              >
                <FileCode2 size={15} />
                <span>{t(UI_COPY.profileSection.configCalloutTitle, locale)}</span>
              </div>
              <p style={{ margin: '0 0 12px', fontSize: '12.3px', lineHeight: 1.55, color: 'var(--text-muted)' }}>
                {t(UI_COPY.profileSection.configCalloutBody, locale)}
              </p>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {PROFILE_CONFIG.email ? (
                  <a href={`mailto:${PROFILE_CONFIG.email}`} className="card-btn-repo mono">
                    <Mail size={13} />
                    <span>{PROFILE_CONFIG.email}</span>
                  </a>
                ) : null}
                <button type="button" className="card-btn-studio" onClick={onOpenResume}>
                  <span>{t(UI_COPY.actions.resumeShort, locale)}</span>
                  <ArrowUpRight size={13} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
