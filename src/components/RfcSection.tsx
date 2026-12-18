import React from 'react';
import { BookOpen, Clock } from 'lucide-react';
import type { Locale } from '../config/profile.config';
import { ENGINEERING_RFCS, type EngineeringRfc } from '../data/rfcs.data';
import { UI_COPY, t } from '../data/ui.i18n';

interface RfcSectionProps {
  locale: Locale;
  onSelectRfc: (rfc: EngineeringRfc) => void;
}

export const RfcSection: React.FC<RfcSectionProps> = ({ locale, onSelectRfc }) => {
  return (
    <section id="engineering-rfcs" className="section-block">
      <div className="container-max">
        <div className="section-eyebrow mono">{t(UI_COPY.rfcSection.eyebrow, locale)}</div>
        <h2 className="section-title">{t(UI_COPY.rfcSection.title, locale)}</h2>
        <p className="section-subtitle">{t(UI_COPY.rfcSection.subtitle, locale)}</p>

        <div className="rfc-grid">
          {ENGINEERING_RFCS.map((rfc) => (
            <article
              key={rfc.id}
              className="rfc-card"
              onClick={() => onSelectRfc(rfc)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectRfc(rfc);
                }
              }}
            >
              <div>
                <div className="card-code-row">
                  <span className={`code-pill mono pill-${rfc.accent}`}>{rfc.code}</span>
                  <span className="telemetry-badge mono">{rfc.keyMetricBadge}</span>
                </div>

                <h3 style={{ fontSize: '17.5px', fontWeight: 700, lineHeight: 1.35, margin: '8px 0 10px' }}>
                  {t(rfc.title, locale)}
                </h3>

                <p style={{ fontSize: '13.1px', lineHeight: 1.6, color: 'var(--text-muted)', margin: '0 0 14px' }}>
                  {t(rfc.summary, locale)}
                </p>

                <div
                  className="mono"
                  style={{
                    fontSize: '11.2px',
                    padding: '9px 11px',
                    borderRadius: '8px',
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-secondary)',
                    overflowX: 'auto',
                    whiteSpace: 'nowrap',
                    marginBottom: '16px',
                  }}
                >
                  {rfc.formulaDisplay.split('|')[0].trim()}
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: '12px',
                  borderTop: '1px solid var(--border-subtle)',
                  gap: '8px',
                }}
              >
                <span
                  style={{
                    fontSize: '11.5px',
                    color: 'var(--text-dim)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                  }}
                >
                  <Clock size={12} />
                  {t(rfc.readingTime, locale)}
                </span>

                <span
                  style={{
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: 'var(--accent-cyan)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                  }}
                >
                  <BookOpen size={13} />
                  {t(UI_COPY.rfcSection.readRfcCta, locale)}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
