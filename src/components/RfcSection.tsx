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
          {locale === 'ja' ? '設計ノート' : locale === 'zh' ? '设计笔记' : 'Design notes'}
        </h2>
        <p className="editorial-lead">
          {locale === 'ja'
            ? 'プロジェクトごとに 1 本ずつ、課題、作ったもの、測定結果、未解決の点をまとめています。'
            : locale === 'zh'
              ? '每个项目一篇：要解决什么、怎么做的、测出了什么、还有什么没解决。'
              : 'One note per project: the problem, what I built, what the tests showed and what is still open.'}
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
                  <span>{t(rfc.keyMetricBadge, locale)}</span>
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
