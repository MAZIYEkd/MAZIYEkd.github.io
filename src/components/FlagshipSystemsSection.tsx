import React from 'react';
import { ArrowUpRight, Github } from 'lucide-react';
import { PROFILE_CONFIG, type Locale, type Project, type TrilingualText } from '../config/profile.config';
import { UI_COPY, t } from '../data/ui.i18n';
import { ProjectSchematic } from './ProjectVisuals';

interface FlagshipSystemsSectionProps {
  locale: Locale;
}

interface ProjectCardProps {
  project: Project;
  locale: Locale;
  /** Services and tools get a larger drawing, a darker border and a category line. */
  featured?: boolean;
  openLabel: TrilingualText;
  evidenceLabel: TrilingualText;
}

const OPEN_SERVICE: TrilingualText = { en: 'Open the service', zh: '打开服务', ja: 'サービスを開く' };
const OPEN_TOOL: TrilingualText = { en: 'Open the tool', zh: '打开工具', ja: 'ツールを開く' };

const ProjectCard: React.FC<ProjectCardProps> = ({ project, locale, featured, openLabel, evidenceLabel }) => {
  const Title = featured ? 'h3' : 'h4';
  return (
    <article className={`bento-card ${featured ? 'featured-card' : ''}`}>
      <div className={`bento-visual ${featured ? 'featured-visual' : ''}`}>
        <ProjectSchematic id={project.id} locale={locale} />
      </div>

      <div className="bento-body">
        <div className="bento-title-row">
          <Title className={`bento-title mono ${featured ? 'featured-title' : ''}`}>{project.name}</Title>
          <span className="method-pill">{t(project.methodTag, locale)}</span>
        </div>

        {featured && <div className="featured-category">{t(project.category, locale)}</div>}
        <p className="bento-desc">{t(project.summary, locale)}</p>

        <div className="bento-stats">
          {project.figures.map((figure) => (
            <div key={figure.value} className="bento-stat-item">
              <strong className="mono">{figure.value}</strong>
              <span className="bento-stat-lbl">{t(figure.label, locale)}</span>
            </div>
          ))}
        </div>

        <p className="bento-limits">{t(project.limits, locale)}</p>

        <div className="bento-tags">
          {project.techStack.slice(0, 5).map((tech) => (
            <span key={tech} className="tag-mono mono">
              {tech}
            </span>
          ))}
        </div>

        <div className="bento-links">
          {project.studioUrl && (
            <a
              href={project.studioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bento-link bento-link-primary"
            >
              <span>{t(openLabel, locale)}</span>
              <ArrowUpRight size={13} />
            </a>
          )}
          <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="bento-link">
            <Github size={13} />
            <span>{t(UI_COPY.actions.sourceShort, locale)}</span>
          </a>
          <a href={project.evidenceUrl} target="_blank" rel="noopener noreferrer" className="bento-link">
            <span>{t(evidenceLabel, locale)}</span>
          </a>
        </div>
      </div>
    </article>
  );
};

export const FlagshipSystemsSection: React.FC<FlagshipSystemsSectionProps> = ({ locale }) => {
  return (
    <section id="systems" className="editorial-section">
      <div className="page-col">
        {/* The two cloud services */}
        <div id="services" className="section-head-row">
          <h2 className="editorial-h2">
            {locale === 'ja' ? 'クラウドサービス' : locale === 'zh' ? '云服务' : 'Cloud services'}
          </h2>
          <span className="section-count mono">{PROFILE_CONFIG.services.length}</span>
        </div>

        <p className="editorial-lead">
          {locale === 'ja'
            ? '九州で毎日使われている公開データを集め、具体的な疑問に答えます。数値はすべて実際のデータから計算したものです。'
            : locale === 'zh'
              ? '收集九州每天都在更新的公开数据，各自回答一个具体的问题。数字都是用真实数据算出来的。'
              : 'Each collects public data from Kyushu around the clock and answers one concrete question. Every figure comes from real data.'}
        </p>

        <div className="featured-grid">
          {PROFILE_CONFIG.services.map((service) => (
            <ProjectCard
              key={service.id}
              project={service}
              locale={locale}
              featured
              openLabel={OPEN_SERVICE}
              evidenceLabel={UI_COPY.actions.checks}
            />
          ))}
        </div>

        {/* The two tools */}
        <div className="section-head-row lab-subhead">
          <h2 className="editorial-h2">
            {locale === 'ja' ? '主力ツール' : locale === 'zh' ? '主打工具' : 'Featured tools'}
          </h2>
          <span className="section-count mono">{PROFILE_CONFIG.featuredTools.length}</span>
        </div>

        <p className="editorial-lead">
          {locale === 'ja'
            ? 'どちらもブラウザで開けばすぐに使えます。Python のコマンドライン版もあり、標準ライブラリだけで動きます。'
            : locale === 'zh'
              ? '两个都能在浏览器里直接用，也有 Python 命令行版本，只依赖标准库。'
              : 'Both run in the browser. Each also has a Python command-line version that needs only the standard library.'}
        </p>

        <div className="featured-grid">
          {PROFILE_CONFIG.featuredTools.map((tool) => (
            <ProjectCard
              key={tool.id}
              project={tool}
              locale={locale}
              featured
              openLabel={OPEN_TOOL}
              evidenceLabel={UI_COPY.actions.checks}
            />
          ))}
        </div>

        {/* The three experiments and the team project */}
        <div className="section-head-row lab-subhead">
          <h3 className="editorial-h3">
            {locale === 'ja' ? '検証用プロジェクト' : locale === 'zh' ? '实验项目' : 'Experiments'}
          </h3>
          <span className="section-count mono">
            {PROFILE_CONFIG.flagshipProjects.length + PROFILE_CONFIG.additionalPrototypes.length}
          </span>
        </div>

        <p className="editorial-lead editorial-lead-compact">
          {locale === 'ja'
            ? 'LLM システムで問題が起きやすい 3 か所（タスクの実行、検索、入力の安全性）を学ぶためのプロトタイプと、東京ガスのワークショップでのチーム開発です。良くない結果も載せています。'
            : locale === 'zh'
              ? '三个学习用原型，对应 LLM 系统容易出问题的三处：任务编排、检索和输入安全，另有一个东京燃气工作坊的团队项目。不好的结果也写在这里。'
              : 'Three learning prototypes about places where LLM systems tend to fail: orchestration, retrieval and input safety. The fourth is a team project from the Tokyo Gas workshop. The weak results are listed too.'}
        </p>

        <div className="bento-grid">
          {PROFILE_CONFIG.flagshipProjects.map((proj) => (
            <ProjectCard
              key={proj.id}
              project={proj}
              locale={locale}
              openLabel={UI_COPY.commandPalette.demoBadge}
              evidenceLabel={UI_COPY.actions.evidence}
            />
          ))}

          {PROFILE_CONFIG.additionalPrototypes.map((proto) => (
            <article key={proto.id} className="bento-card bento-card-short">
              <div className="bento-visual">
                <ProjectSchematic id={proto.id} locale={locale} />
              </div>

              <div className="bento-body">
                <div className="bento-title-row">
                  <h4 className="bento-title mono" style={{ fontSize: '14.5px' }}>
                    {proto.name}
                  </h4>
                  <span className="method-pill">{t(proto.methodTag, locale)}</span>
                </div>

                <p className="bento-desc">{t(proto.description, locale)}</p>

                <div className="bento-links">
                  <a href={proto.repoUrl} target="_blank" rel="noopener noreferrer" className="bento-link">
                    <Github size={13} />
                    <span>
                      {locale === 'ja'
                        ? 'リポジトリを見る'
                        : locale === 'zh'
                          ? '查看仓库'
                          : 'View repository'}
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
