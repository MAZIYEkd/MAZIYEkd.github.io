import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Locale } from '../config/profile.config';
import { ENGINEERING_RFCS, type EngineeringRfc } from '../data/rfcs.data';
import { t } from '../data/ui.i18n';

interface RfcSectionProps {
  locale: Locale;
  onSelectRfc: (rfc: EngineeringRfc) => void;
}

export const RfcSection: React.FC<RfcSectionProps> = ({ locale, onSelectRfc }) => {
  return (
    <section id="engineering-rfcs" className="editorial-section">
      <div className="page-col">
        <h2 className="editorial-h2">
          {locale === 'ja' ? '設計ノート' : locale === 'zh' ? '设计笔记' : 'Notes & RFCs'}
        </h2>
        <p className="editorial-lead">
          {locale === 'ja'
            ? 'なぜこの方式を選んだのか、数式とベンチマーク比較とともに短くまとめました。'
            : locale === 'zh'
              ? '记录三个项目里的核心取舍、公式推导和对比实验。'
              : 'Short engineering memos on the math, invariants, and trade-offs behind each project.'}
        </p>

        <div className="notes-list">
          {ENGINEERING_RFCS.map((rfc) => (
            <button
              key={rfc.id}
              type="button"
              className="note-row"
              onClick={() => onSelectRfc(rfc)}
            >
              <div className="note-row-main">
                <div className="note-row-meta mono">
                  <span>{rfc.code}</span>
                  <span>·</span>
                  <span>{rfc.keyMetricBadge}</span>
                  <span>·</span>
                  <span>{t(rfc.readingTime, locale)}</span>
                </div>
                <div className="note-row-title">{t(rfc.title, locale)}</div>
                <div className="note-row-summary">{t(rfc.summary, locale)}</div>
              </div>
              <ArrowUpRight size={16} className="note-row-arrow" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
