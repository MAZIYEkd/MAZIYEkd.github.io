import React, { useState } from 'react';
import { ChevronDown, Mail } from 'lucide-react';
import { PROFILE_CONFIG, type Locale } from '../config/profile.config';
import { t } from '../data/ui.i18n';

interface ProfileSkillsSectionProps {
  locale: Locale;
  onOpenResume: () => void;
}

export const ProfileSkillsSection: React.FC<ProfileSkillsSectionProps> = ({
  locale,
}) => {
  const [openIdx, setOpenIdx] = useState<number>(0);

  return (
    <section id="profile-skills" className="editorial-section">
      <div className="page-col">
        <h2 className="editorial-h2">
          {locale === 'ja' ? '経歴' : locale === 'zh' ? '经历' : 'Background'}
        </h2>

        <div className="timeline-rows">
          {PROFILE_CONFIG.timeline.map((entry, idx) => {
            const isOpen = openIdx === idx;
            const initials = idx === 0 ? 'KU' : 'TG';
            return (
              <div key={idx} className="tl-item">
                <button
                  type="button"
                  className="tl-trigger"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                >
                  <span className="tl-avatar mono">{initials}</span>
                  <div className="tl-head-main">
                    <div className="tl-org-row">
                      <span className="tl-org">{t(entry.org, locale)}</span>
                      <ChevronDown
                        size={14}
                        className={`tl-chevron ${isOpen ? 'open' : ''}`}
                      />
                    </div>
                    <div className="tl-role">{t(entry.role, locale)}</div>
                  </div>
                  <span className="tl-period mono">{entry.period}</span>
                </button>

                {isOpen && (
                  <div className="tl-body">
                    <ul>
                      {entry.bullets[locale].map((b, bIdx) => (
                        <li key={bIdx}>{b}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <h2 className="editorial-h2" style={{ marginTop: '48px' }}>
          {locale === 'ja' ? '技術スタック' : locale === 'zh' ? '技术栈' : 'Skills'}
        </h2>

        <div className="skills-flat">
          {PROFILE_CONFIG.skillMatrix.map((group) => (
            <div key={group.id} className="skill-group-row">
              <div className="skill-group-label">{t(group.category, locale)}</div>
              <div className="skill-chips-wrap">
                {group.items.map((item) => (
                  <span key={item} className="skill-pill">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
          <div className="skill-group-row">
            <div className="skill-group-label">
              {locale === 'ja' ? '言語' : locale === 'zh' ? '语言' : 'Languages'}
            </div>
            <div className="skill-chips-wrap">
              {PROFILE_CONFIG.spokenLanguages.map((lang) => (
                <span key={lang.code} className="skill-pill" title={t(lang.level, locale)}>
                  {t(lang.label, locale)}
                </span>
              ))}
            </div>
          </div>
        </div>

        {PROFILE_CONFIG.email ? (
          <div className="contact-line">
            <a href={`mailto:${PROFILE_CONFIG.email}`} className="pill-btn">
              <Mail size={14} />
              <span>{PROFILE_CONFIG.email}</span>
            </a>
          </div>
        ) : null}
      </div>
    </section>
  );
};
