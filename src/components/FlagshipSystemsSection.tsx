import React from 'react';
import { ArrowUpRight, Github } from 'lucide-react';
import { PROFILE_CONFIG, type Locale } from '../config/profile.config';
import { UI_COPY, t, testCount } from '../data/ui.i18n';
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
            {PROFILE_CONFIG.projects.length + PROFILE_CONFIG.workshopProjects.length}
          </span>
        </div>

        <p className="editorial-lead">
          {locale === 'ja'
            ? 'LLM システムで問題が起きやすい 3 か所（タスクの実行、検索、入力の安全性）を学ぶためのプロトタイプです。コーディングエージェントを活用して作成し、その後あらためて評価しました。良くない結果も載せています。'
            : locale === 'zh'
              ? '三个学习用原型，对应 LLM 系统容易出问题的三处：任务编排、检索和输入安全。借助 AI 编程代理完成，之后重新做了评测，不好的结果也写在这里。'
              : 'Three learning prototypes about places where LLM systems tend to fail: orchestration, retrieval and input safety. They were built with an AI coding agent and later re-tested. The weak results are listed too.'}
        </p>

        <div className="bento-grid">
          {PROFILE_CONFIG.projects.map((proj) => (
            <article key={proj.id} className="bento-card">
              <div className="bento-visual">
                <ProjectSchematic id={proj.id} />
              </div>

              <div className="bento-body">
                <div className="bento-title-row">
                  <h3 className="bento-title">{proj.name}</h3>
                  <span className="bento-badge mono">{testCount(proj.tests, locale)}</span>
                </div>

                <p className="bento-desc">{t(proj.summary, locale)}</p>

                <div className="bento-stats mono">
                  {proj.figures.map((m, idx) => (
                    <span key={idx} className="bento-stat-item">
                      <strong>{m.value}</strong>
                      <span className="bento-stat-lbl">{t(m.label, locale)}</span>
                    </span>
                  ))}
                </div>

                <p className="bento-limits">{t(proj.limits, locale)}</p>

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
                    <span>{t(UI_COPY.commandPalette.demoBadge, locale)}</span>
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
                  <a
                    href={proj.evidenceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bento-link"
                  >
                    <span>{t(UI_COPY.actions.evidence, locale)}</span>
                  </a>
                </div>
              </div>
            </article>
          ))}

          {/* The team project fills the fourth cell of the grid. */}
          {PROFILE_CONFIG.workshopProjects.map((proto) => (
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
