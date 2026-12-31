import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy, FileText, Terminal } from 'lucide-react';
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
  const [copied, setCopied] = useState(false);

  const handleCopyHandle = async () => {
    try {
      await navigator.clipboard.writeText(`@${PROFILE_CONFIG.githubHandle}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="hero-editorial">
      <div className="page-col">
        <div className="hero-split">
          <div className="hero-text-col">
            <h1 className="hero-greeting">
              {locale === 'ja' ? (
                <>
                  {t(PROFILE_CONFIG.localizedName, locale)}{' '}
                  <span className="editorial-italic">です</span>
                </>
              ) : locale === 'zh' ? (
                <>
                  你好，我是 {t(PROFILE_CONFIG.localizedName, locale)}
                </>
              ) : (
                <>
                  {t(PROFILE_CONFIG.localizedName, locale)}
                  <span className="hero-period">.</span>
                </>
              )}
            </h1>

            <p className="hero-subtitle-meta">
              {t(PROFILE_CONFIG.universityLocalized, locale)}
              <span className="meta-sep" aria-hidden="true">
                ·
              </span>
              {t(PROFILE_CONFIG.focus, locale)}
            </p>

            <p className="hero-tagline">{t(PROFILE_CONFIG.heroTagline, locale)}</p>

            <div className="hero-actions">
              <button type="button" className="pill-btn pill-btn-dark" onClick={onOpenResume}>
                <FileText size={14} />
                <span>{t(UI_COPY.actions.resumeShort, locale)}</span>
              </button>

              <a
                href={PROFILE_CONFIG.githubProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pill-btn"
              >
                <span>GitHub</span>
                <ArrowUpRight size={13} />
              </a>

              <button
                type="button"
                className="pill-btn mono"
                onClick={handleCopyHandle}
                title={t(UI_COPY.actions.copyHandle, locale)}
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                <span aria-live="polite">
                  {copied ? t(UI_COPY.actions.copied, locale) : `@${PROFILE_CONFIG.githubHandle}`}
                </span>
              </button>

              <button
                type="button"
                className="pill-btn mono"
                onClick={onOpenCommandPalette}
                aria-label={t(UI_COPY.commandPalette.title, locale)}
              >
                <Terminal size={13} />
                <span>⌘K</span>
              </button>
            </div>
          </div>

          <div className="hero-avatar-col">
            <div className="avatar-trigger">
              <span className="avatar-circle mono" aria-hidden="true">
                MZ
              </span>
              <span className="avatar-status-bubble">
                {locale === 'ja' ? '福岡、日本 (UTC+9)' : locale === 'zh' ? '日本福冈 (UTC+9)' : 'Fukuoka, Japan (UTC+9)'}
              </span>
            </div>
          </div>
        </div>

        {/* One result per project, next to what it was compared against */}
        <div
          className="metric-strip"
          role="group"
          aria-label={locale === 'ja' ? '主な数値' : locale === 'zh' ? '主要数据' : 'Selected figures'}
        >
          {PROFILE_CONFIG.headlineFigures.map((figure) => (
            <a key={figure.project} href={figure.href} className="metric-cell">
              <div className="metric-num mono">{figure.value}</div>
              <div className="metric-lbl">{t(figure.label, locale)}</div>
              <div className="metric-src mono">{figure.project}</div>
            </a>
          ))}
        </div>
        <p className="metric-footnote">
          {locale === 'ja'
            ? 'kv-lab は公開仕様からの計算、aegis-flow はシミュレーション、prism-rag と sentinel-eval は公開データセットでの測定です（2026-12-31、既定の設定のまま）。trace-diff は初回の測定で見つかった不具合を直したあとの値です。'
            : locale === 'zh'
              ? 'kv-lab 是根据公开规格算出来的，aegis-flow 是模拟结果，prism-rag 和 sentinel-eval 用公开数据集测得（2026-12-31，默认设置，没有调参）。trace-diff 是修好首次测试发现的问题后的结果。'
              : 'kv-lab is calculated from published specifications, aegis-flow is simulated, and prism-rag and sentinel-eval were measured on public datasets (2026-12-31, default settings, no tuning). The trace-diff figure is from after I fixed the bugs its first run found. '}
          <a href={PROFILE_CONFIG.evidenceUrl} target="_blank" rel="noopener noreferrer" className="underline-link">
            {locale === 'ja'
              ? 'スクリプト、信頼区間、制約'
              : locale === 'zh'
                ? '脚本、置信区间与局限'
                : 'Scripts, confidence intervals and limits'}
          </a>
        </p>
      </div>
    </section>
  );
};
