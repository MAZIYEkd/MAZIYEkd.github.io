import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy, FileText, Terminal } from 'lucide-react';
import { PROFILE_CONFIG, type Locale } from '../config/profile.config';
import { UI_COPY, t } from '../data/ui.i18n';

interface HeroSectionProps {
  locale: Locale;
  onOpenResume: () => void;
  onOpenCommandPalette: () => void;
}

const STATUSES: Record<Locale, string[]> = {
  en: ['Fukuoka, UTC+9', 'Next: a real embedding model', 'Next: a classifier behind the rules'],
  zh: ['日本福冈，UTC+9', '下一步：换成真正的向量模型', '下一步：在规则后面加分类模型'],
  ja: ['福岡、UTC+9', '次は本物の埋め込みモデル', '次はルールの後段に分類モデル'],
};

export const HeroSection: React.FC<HeroSectionProps> = ({
  locale,
  onOpenResume,
  onOpenCommandPalette,
}) => {
  const [statusIdx, setStatusIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const statuses = STATUSES[locale];
  const currentStatus = statuses[statusIdx % statuses.length];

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
              {locale === 'ja'
                ? `${t(PROFILE_CONFIG.localizedName, locale)} です`
                : locale === 'zh'
                  ? `你好，我是 ${t(PROFILE_CONFIG.localizedName, locale)}`
                  : `Hi, I'm ${t(PROFILE_CONFIG.localizedName, locale)}`}
            </h1>

            <p className="hero-tagline">{t(PROFILE_CONFIG.heroTagline, locale)}</p>

            <div className="hero-actions">
              <button type="button" className="pill-btn pill-btn-dark" onClick={onOpenResume}>
                <FileText size={14} />
                <span>
                  {locale === 'ja' ? '職務経歴書' : locale === 'zh' ? '简历' : 'Resume'}
                </span>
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

              <button type="button" className="pill-btn mono" onClick={handleCopyHandle}>
                {copied ? <Check size={13} /> : <Copy size={13} />}
                <span>{copied ? (locale === 'zh' ? '已复制' : locale === 'ja' ? 'コピーしました' : 'Copied') : `@${PROFILE_CONFIG.githubHandle}`}</span>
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
            <button
              type="button"
              className="avatar-trigger"
              onClick={() => setStatusIdx((prev) => prev + 1)}
              title={
                locale === 'ja'
                  ? 'クリックで表示を切り替え'
                  : locale === 'zh'
                    ? '点击切换'
                    : 'Click for the next line'
              }
            >
              <span className="avatar-circle mono">MZ</span>
              <span className="avatar-status-bubble">{currentStatus}</span>
            </button>
          </div>
        </div>

        {/* Each cell pairs the result with what it was compared against. */}
        <div
          className="metric-strip"
          aria-label={locale === 'ja' ? '評価結果の要約' : locale === 'zh' ? '评测结果摘要' : 'Summary of results'}
        >
          {PROFILE_CONFIG.headlineFigures.map((figure) => (
            <a key={figure.value} href="#systems" className="metric-cell">
              <div className="metric-num mono">{figure.value}</div>
              <div className="metric-lbl">{t(figure.label, locale)}</div>
            </a>
          ))}
        </div>
        <p className="metric-footnote">
          {locale === 'ja'
            ? '2026-12-31 に既定の設定のまま再評価しました。Aegis-Flow の数値はシミュレーション、ほかは公開データセットによるものです。'
            : locale === 'zh'
              ? '2026-12-31 用默认设置重新评测，没有调参。Aegis-Flow 的数字是模拟结果，其余来自公开数据集。'
              : 'Re-tested on 2026-12-31 with default settings and no tuning. Aegis-Flow figures are simulated. The others use public datasets. '}
          <a
            href={PROFILE_CONFIG.evidenceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline-link"
          >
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
