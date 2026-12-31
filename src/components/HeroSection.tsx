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
    'Checking KV math by hand',
    'Diffing OTel traces locally',
    'Reading GPU datasheets',
    'Fukuoka, JP · UTC+9',
  ],
  zh: [
    '在手推 KV 缓存显存公式',
    '本地对比 OTel Trace 火焰图',
    '翻 GPU 硬件手册中',
    '日本福冈 · UTC+9',
  ],
  ja: [
    'KVメモリ式を手計算で検証中',
    'ローカルでOTelトレース比較中',
    'GPUデータシート読書中',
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
              {locale === 'ja'
                ? 'LLM推論解析 / ローカルプロファイリング / 分散システム'
                : locale === 'zh'
                  ? 'LLM 推理分析 / 本地追踪调试 / 分布式系统'
                  : 'LLM inference physics, local profiling & reliable systems'}
            </p>

            <p className="hero-tagline">
              {locale === 'ja'
                ? 'GPUデータシートの厳密計算ツール、ブラウザ完結のトレース差分アナライザ、制約事項まで明記した小さな実験リポジトリを作っています。'
                : locale === 'zh'
                  ? '把大模型推理里容易含糊的显存、延迟和故障问题，做成零假数据、能直接在浏览器里验证的小工具。'
                  : 'I build small, inspectable tools you can run in your browser — analytical KV-cache math, local-first trace diffing, and honest offline experiments.'}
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
                <span>
                  {copied
                    ? locale === 'zh'
                      ? '已复制'
                      : locale === 'ja'
                        ? 'コピー済'
                        : 'Copied'
                    : `@${PROFILE_CONFIG.githubHandle}`}
                </span>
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

        {/* Quiet hairline metric row */}
        <div className="metric-strip" aria-label="Selected figures">
          {PROFILE_CONFIG.verifiedTelemetry.map((card) => (
            <a
              key={card.id}
              href={card.id === 'mla-compression' ? '#kv-calculator' : '#systems'}
              className="metric-cell"
            >
              <div className="metric-num mono">{card.value}</div>
              <div className="metric-lbl">{t(card.label, locale)}</div>
              <div className="metric-src mono">{card.sourceProject}</div>
            </a>
          ))}
        </div>
        <p className="metric-footnote">
          {locale === 'ja'
            ? 'kv-lab は公開仕様値からの厳密な解析計算、trace-diff は実JSONのローカル解析。システム実験群（aegis-flow / prism-rag / sentinel-eval）は模擬障害・小規模評価セットによる計測で、各READMEに限界を明記しています。'
            : locale === 'zh'
              ? 'kv-lab 为公开参数解析计算，trace-diff 为本地真实 JSON 解析；系统实验仓库（aegis-flow / prism-rag / sentinel-eval）基于模拟故障与自建小样本集，各 README 均已如实写明局限。'
              : 'kv-lab uses exact analytical math from published specs and trace-diff parses real JSON locally. The three systems lab repos use simulated faults, a small curated corpus, and template payloads — trade-offs are documented in each README.'}
        </p>
      </div>
    </section>
  );
};
