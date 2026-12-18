import React from 'react';
import { CheckCircle2, GitBranch, X } from 'lucide-react';
import type { Locale } from '../config/profile.config';
import type { EngineeringRfc } from '../data/rfcs.data';
import { UI_COPY, t } from '../data/ui.i18n';

interface RfcReaderModalProps {
  rfc: EngineeringRfc | null;
  locale: Locale;
  onClose: () => void;
}

export const RfcReaderModal: React.FC<RfcReaderModalProps> = ({ rfc, locale, onClose }) => {
  if (!rfc) return null;

  return (
    <div
      className="modal-backdrop no-print"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={t(rfc.title, locale)}
    >
      <div className="modal-panel">
        {/* Top Modal Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '16px',
            padding: '20px 24px',
            borderBottom: '1px solid var(--border-subtle)',
            background: 'var(--bg-card)',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
              <span className={`code-pill mono pill-${rfc.accent}`}>{rfc.code}</span>
              <span className="telemetry-badge mono">{rfc.keyMetricBadge}</span>
              <span className="mono" style={{ fontSize: '11.5px', color: 'var(--text-dim)' }}>
                {t(rfc.readingTime, locale)}
              </span>
            </div>
            <h2 style={{ margin: 0, fontSize: '21px', fontWeight: 700 }}>{t(rfc.title, locale)}</h2>
          </div>

          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={15} />
            <span>{t(UI_COPY.rfcSection.modalLabels.close, locale)}</span>
          </button>
        </div>

        {/* RFC Technical Content Body */}
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* 1. Problem Statement */}
          <div>
            <h3 style={{ margin: '0 0 8px', fontSize: '14px', color: 'var(--accent-cyan)' }}>
              {t(UI_COPY.rfcSection.modalLabels.problemStatement, locale)}
            </h3>
            <p style={{ margin: 0, fontSize: '13.6px', lineHeight: 1.66, color: 'var(--text-secondary)' }}>
              {t(rfc.problemStatement, locale)}
            </p>
          </div>

          {/* 2. Mathematical Formulation */}
          <div>
            <h3 style={{ margin: '0 0 8px', fontSize: '14px', color: 'var(--accent-cyan)' }}>
              {t(UI_COPY.rfcSection.modalLabels.mathInvariant, locale)}
            </h3>
            <div
              className="mono"
              style={{
                padding: '13px 16px',
                borderRadius: '10px',
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-strong)',
                fontSize: '12.8px',
                fontWeight: 600,
                color: 'var(--text-primary)',
                overflowX: 'auto',
                marginBottom: '8px',
              }}
            >
              {rfc.formulaDisplay}
            </div>
            <p style={{ margin: 0, fontSize: '12.8px', lineHeight: 1.58, color: 'var(--text-muted)' }}>
              {t(rfc.formulaCaption, locale)}
            </p>
          </div>

          {/* 3. Production Python Snippet */}
          <div>
            <h3 style={{ margin: '0 0 8px', fontSize: '14px', color: 'var(--accent-cyan)' }}>
              {t(UI_COPY.rfcSection.modalLabels.referenceCode, locale)}
            </h3>
            <pre className="json-viewer mono">{rfc.codeSnippet}</pre>
          </div>

          {/* 4. Verified CI Ablation Table */}
          <div>
            <h3 style={{ margin: '0 0 8px', fontSize: '14px', color: 'var(--accent-cyan)' }}>
              {t(UI_COPY.rfcSection.modalLabels.ablationTable, locale)}
            </h3>
            <div style={{ overflowX: 'auto', border: '1px solid var(--border-subtle)', borderRadius: '10px' }}>
              <table className="ablation-table">
                <thead>
                  <tr>
                    <th>{t(rfc.ablationHeaders.variant, locale)}</th>
                    <th className="mono">{rfc.ablationHeaders.col1}</th>
                    <th className="mono">{rfc.ablationHeaders.col2}</th>
                    <th className="mono">{rfc.ablationHeaders.col3}</th>
                    <th className="mono">{rfc.ablationHeaders.col4}</th>
                  </tr>
                </thead>
                <tbody>
                  {rfc.ablationRows.map((row, idx) => (
                    <tr key={idx} className={row.isOurs ? 'ours-row' : ''}>
                      <td>
                        {row.isOurs && (
                          <CheckCircle2
                            size={13}
                            style={{
                              color: 'var(--accent-emerald)',
                              verticalAlign: 'text-bottom',
                              marginRight: '6px',
                            }}
                          />
                        )}
                        {t(row.variant, locale)}
                      </td>
                      <td className="mono">{row.col1}</td>
                      <td className="mono">{row.col2}</td>
                      <td className="mono">{row.col3}</td>
                      <td className="mono">{row.col4}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 5. Engineering Takeaways */}
          <div>
            <h3 style={{ margin: '0 0 8px', fontSize: '14px', color: 'var(--accent-cyan)' }}>
              {t(UI_COPY.rfcSection.modalLabels.takeaways, locale)}
            </h3>
            <ul className="verified-list" style={{ marginBottom: 0 }}>
              {rfc.takeaways[locale].map((pt, idx) => (
                <li key={idx}>{pt}</li>
              ))}
            </ul>
          </div>

          {/* Footer Studio & Source Actions */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '10px',
              paddingTop: '14px',
              borderTop: '1px solid var(--border-subtle)',
              flexWrap: 'wrap',
            }}
          >
            <a
              href={rfc.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="card-btn-repo"
            >
              <GitBranch size={13.5} />
              <span>{t(UI_COPY.actions.sourceAndCi, locale)}</span>
            </a>
            <a
              href={rfc.studioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              <span>{t(UI_COPY.actions.openLiveStudio, locale)}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
