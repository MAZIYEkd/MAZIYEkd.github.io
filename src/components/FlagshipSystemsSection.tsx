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
        {/* 1. Featured Original Tools (Top 2-Column Showcase) */}
        <div className="section-head-row">
          <h2 className="editorial-h2">
            {locale === 'ja'
              ? '主力ツール'
              : locale === 'zh'
                ? '主打工具'
                : 'Featured tools'}
          </h2>
          <span className="section-count mono">{PROFILE_CONFIG.featuredTools.length}</span>
        </div>

        <p className="editorial-lead">
          {locale === 'ja'
            ? '実際に毎日使える、ゼロ依存・擬似データなしのオリジナル開発ツール。ブラウザ上でそのまま動きます。'
            : locale === 'zh'
              ? '两个独立从零写起的实用工具：无虚假压测、Python 核心零第三方依赖，打开网页就能直接上手。'
              : 'Two original, zero-dependency engineering tools built for real work — no fake benchmarks, running directly in the browser.'}
        </p>

        <div className="featured-grid">
          {PROFILE_CONFIG.featuredTools.map((tool) => (
            <article key={tool.id} className="bento-card featured-card">
              <div className="bento-visual featured-visual">
                <ProjectSchematic id={tool.id} />
              </div>

              <div className="bento-body">
                <div className="bento-title-row">
                  <h3 className="bento-title featured-title mono">{tool.name}</h3>
                  <span className="method-pill mono">{t(tool.methodologyTag, locale)}</span>
                </div>

                <div className="featured-category">{t(tool.category, locale)}</div>
                <p className="bento-desc">{t(tool.summary, locale)}</p>

                <div className="bento-stats mono">
                  {tool.headlineMetrics.map((m, idx) => (
                    <span key={idx} className="bento-stat-item">
                      <strong>{m.value}</strong>
                      <span className="bento-stat-lbl">{t(m.label, locale)}</span>
                    </span>
                  ))}
                </div>

                <div className="bento-tags">
                  {tool.techStack.slice(0, 5).map((tech) => (
                    <span key={tech} className="tag-mono mono">
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="bento-links">
                  <a
                    href={tool.studioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bento-link bento-link-primary"
                  >
                    <span>
                      {locale === 'ja'
                        ? 'ツールを開く'
                        : locale === 'zh'
                          ? '打开工具'
                          : 'Launch tool'}
                    </span>
                    <ArrowUpRight size={13} />
                  </a>
                  <a
                    href={tool.repoUrl}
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
        </div>

        {/* 2. Systems Lab Grid (Unified Pure-White Suite + Workshop Repo) */}
        <div className="section-head-row lab-subhead">
          <h3 className="editorial-h3">
            {locale === 'ja'
              ? 'システム実験室'
              : locale === 'zh'
                ? '系统实验室'
                : 'Systems lab'}
          </h3>
          <span className="section-count mono">
            {PROFILE_CONFIG.flagshipProjects.length + PROFILE_CONFIG.additionalPrototypes.length}
          </span>
        </div>

        <p className="editorial-lead editorial-lead-compact">
          {locale === 'ja'
            ? '耐障害DAG・多言語RRF検索・ルールベースガードレールの検証リポジトリと、東京ガス冬季ワークショップでのチーム開発成果物。'
            : locale === 'zh'
              ? '覆盖异步 DAG 容错、多语言 RRF 检索和规则护栏的三个离线实验仓库，以及东京燃气冬季工作坊的团队原型。'
              : 'Three offline experiments covering async DAG failover, multilingual RRF retrieval, and rule-based guardrails — plus a collaborative workshop sprint repo.'}
        </p>

        <div className="bento-grid">
          {PROFILE_CONFIG.flagshipProjects.map((proj) => (
            <article key={proj.id} className="bento-card">
              <div className="bento-visual">
                <ProjectSchematic id={proj.id} />
              </div>

              <div className="bento-body">
                <div className="bento-title-row">
                  <h4 className="bento-title mono">{proj.name}</h4>
                  <span className="method-pill mono">{t(proj.methodologyTag, locale)}</span>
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

          {PROFILE_CONFIG.additionalPrototypes.map((proto) => (
            <article key={proto.id} className="bento-card">
              <div className="bento-visual">
                <ProjectSchematic id={proto.id} />
              </div>

              <div className="bento-body">
                <div className="bento-title-row">
                  <h4 className="bento-title mono" style={{ fontSize: '14.5px' }}>
                    {proto.name}
                  </h4>
                  <span className="method-pill mono">{t(proto.methodologyTag, locale)}</span>
                </div>

                <p className="bento-desc">{t(proto.description, locale)}</p>

                <div className="bento-tags" style={{ marginTop: 'auto' }}>
                  {proto.techStack.map((tag) => (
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
                    className="bento-link"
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
