import React from 'react';
import { ArrowUpRight, Github } from 'lucide-react';
import { PROFILE_CONFIG, type Locale } from '../config/profile.config';
import { t } from '../data/ui.i18n';
import { ProjectSchematic } from './ProjectVisuals';

interface FlagshipSystemsSectionProps {
  locale: Locale;
}

export const FlagshipSystemsSection: React.FC<FlagshipSystemsSectionProps> = ({ locale }) => {
  return (
    <section id="systems" className="editorial-section">
      <div className="page-col">
        <div className="section-head-row">
          <h2 className="editorial-h2">
            {locale === 'ja' ? 'プロジェクト' : locale === 'zh' ? '项目' : 'Projects'}
          </h2>
          <span className="section-count mono">
            {PROFILE_CONFIG.flagshipProjects.length + PROFILE_CONFIG.additionalPrototypes.length}
          </span>
        </div>

        <p className="editorial-lead">
          {locale === 'ja'
            ? '本番LLMシステムでよく壊れる3つの箇所（オーケストレーション・検索・安全性）を、それぞれ小さなオープンソース実装とブラウザ上で触れるデモにまとめました。'
            : locale === 'zh'
              ? '围绕生产级大模型系统最容易出问题的三个环节（任务编排、混合检索、安全护栏），每个项目都有 Python 核心引擎、单元测试和零后端的网页演示。'
              : 'Three open-source repos targeting the parts of production LLM systems that break most often — orchestration, retrieval, and guardrails — each with tests and a live browser demo.'}
        </p>

        <div className="bento-grid">
          {PROFILE_CONFIG.flagshipProjects.map((proj) => (
            <article key={proj.id} className="bento-card">
              <div className="bento-visual">
                <ProjectSchematic id={proj.id} />
              </div>

              <div className="bento-body">
                <div className="bento-title-row">
                  <h3 className="bento-title">{proj.name}</h3>
                  <span className="bento-badge mono">{proj.testBadge}</span>
                </div>

                <p className="bento-desc">{t(proj.summary, locale)}</p>

                <div className="bento-stats mono">
                  {proj.headlineMetrics.map((m, idx) => (
                    <span key={idx} className="bento-stat-item">
                      <strong>{m.value}</strong>
                      <span className="bento-stat-lbl">{t(m.label, locale)}</span>
                    </span>
                  ))}
                </div>

                <div className="bento-tags">
                  {proj.techStack.slice(0, 4).map((tech) => (
                    <span key={tech} className="tag-mono mono">
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="bento-links">
                  <a
                    href={proj.studioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bento-link bento-link-primary"
                  >
                    <span>
                      {locale === 'ja' ? 'デモを開く' : locale === 'zh' ? '打开演示' : 'Live demo'}
                    </span>
                    <ArrowUpRight size={13} />
                  </a>
                  <a
                    href={proj.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bento-link"
                  >
                    <Github size={13} />
                    <span>{locale === 'ja' ? 'ソース' : locale === 'zh' ? '源码' : 'Source'}</span>
                  </a>
                </div>
              </div>
            </article>
          ))}

          {/* Sibling industry workshop card completes the clean 2x2 bento grid */}
          {PROFILE_CONFIG.additionalPrototypes.map((proto) => (
            <article key={proto.id} className="bento-card">
              <div className="bento-visual">
                <ProjectSchematic id={proto.id} />
              </div>

              <div className="bento-body">
                <div className="bento-title-row">
                  <h3 className="bento-title mono" style={{ fontSize: '15px' }}>
                    {proto.name}
                  </h3>
                  <span className="bento-badge mono">{t(proto.badge, locale)}</span>
                </div>

                <p className="bento-desc">{t(proto.description, locale)}</p>

                <div className="bento-tags" style={{ marginTop: 'auto' }}>
                  {proto.techStack.slice(0, 4).map((tag) => (
                    <span key={tag} className="tag-mono mono">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="bento-links">
                  <a
                    href={proto.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bento-link bento-link-primary"
                  >
                    <Github size={13} />
                    <span>
                      {locale === 'ja'
                        ? 'リポジトリを見る'
                        : locale === 'zh'
                          ? '查看仓库'
                          : 'View repo'}
                    </span>
                    <ArrowUpRight size={13} />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
