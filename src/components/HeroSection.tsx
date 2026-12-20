import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy, FileText, Terminal } from 'lucide-react';
import { PROFILE_CONFIG, type Locale } from '../config/profile.config';
import { t } from '../data/ui.i18n';

interface HeroSectionProps {
  locale: Locale;
  onOpenResume: () => void;
  onOpenCommandPalette: () => void;
}

const FUN_STATUSES: Record<Locale, string[]> = {
  en: [
    'Building reliable LLM systems',
    'Tuning RRF k=60',
    'Writing tests before coffee',
    'Fukuoka, JP · UTC+9',
  ],
  zh: [
    '在写更靠谱的大模型系统',
    '调参 RRF k=60 中',
    '先写测试再喝咖啡',
    '日本福冈 · UTC+9',
  ],
  ja: [
    '壊れにくいLLM基盤を構築中',
    'RRF k=60 を調整中',
    'テストを書いてからコーヒー',
    '福岡 · UTC+9',
  ],
};

export const HeroSection: React.FC<HeroSectionProps> = ({
  locale,
  onOpenResume,
  onOpenCommandPalette,
}) => {
  const [statusIdx, setStatusIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const statuses = FUN_STATUSES[locale];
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
                ? `${t(PROFILE_CONFIG.localizedName, locale)} です `
                : locale === 'zh'
                  ? `你好，我是${t(PROFILE_CONFIG.localizedName, locale)} `
                  : `Hi, I'm ${t(PROFILE_CONFIG.localizedName, locale)} `}
              <span className="wave-hand" role="img" aria-label="wave">
                👋
              </span>
            </h1>

            <p className="hero-tagline">
              {locale === 'ja'
                ? '九州大学大学院 修士課程。壊れにくいLLM基盤・ハイブリッド検索・ガードレールを、検証できる形でフルスタックに作っています。'
                : locale === 'zh'
                  ? '九州大学硕士在读。做能跑测试、能复现、能直接点开试玩的大模型系统——多智能体编排、混合检索 RAG 与亚毫秒安全护栏。'
                  : 'M.S. student at Kyushu University. I build reliable LLM systems you can actually test and poke at — async agent DAGs, hybrid RAG, and sub-ms guardrails.'}
            </p>

            <div className="hero-actions">
              <button type="button" className="pill-btn pill-btn-dark" onClick={onOpenResume}>
                <FileText size={14} />
                <span>
                  {locale === 'ja' ? '職務経歴書' : locale === 'zh' ? '单页简历' : 'Resume'}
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
                <span>{copied ? (locale === 'zh' ? '已复制' : locale === 'ja' ? 'コピー済' : 'Copied') : `@${PROFILE_CONFIG.githubHandle}`}</span>
              </button>

              <button
                type="button"
                className="pill-btn mono"
                onClick={onOpenCommandPalette}
                aria-label="Open command palette"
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
                  ? 'クリックでステータス切替'
                  : locale === 'zh'
                    ? '点一下切换状态'
                    : 'Click to cycle status'
              }
            >
              <span className="avatar-circle mono">MZ</span>
              <span className="avatar-status-bubble">{currentStatus}</span>
            </button>
          </div>
        </div>

        {/* Quiet hairline metric row — clickable jump to systems */}
        <div className="metric-strip" aria-label="Measured benchmark summary">
          {PROFILE_CONFIG.verifiedTelemetry.map((card) => (
            <a key={card.id} href="#systems" className="metric-cell">
              <div className="metric-num mono">{card.value}</div>
              <div className="metric-lbl">{t(card.label, locale)}</div>
            </a>
          ))}
        </div>
        <p className="metric-footnote">
          {locale === 'ja'
            ? '※ ベンチマークはオフラインの模擬実行器／自作評価セット／テンプレート生成データによる測定値です。各リポジトリREADMEに制約事項を明記しています。'
            : locale === 'zh'
              ? '注：以上指标来自本地确定性模拟执行器 / 自建小语料 / 模板样本评测，各仓库 README 均已如实标注方法与局限。'
              : 'Note: Benchmarks run on offline simulated executors, a small curated corpus, and template-generated payloads — limitations are documented in each README.'}
        </p>
      </div>
    </section>
  );
};
