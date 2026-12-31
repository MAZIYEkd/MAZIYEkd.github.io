import React, { useRef, useState } from 'react';
import {
  BookOpen,
  Command,
  FileText,
  FolderGit2,
  Github,
  Home,
  Moon,
  Sun,
  Workflow,
} from 'lucide-react';
import { PROFILE_CONFIG, type Locale } from '../config/profile.config';

interface FloatingDockProps {
  locale: Locale;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenCommandPalette: () => void;
  onOpenResume: () => void;
}

interface DockAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  onClick?: () => void;
  href?: string;
  external?: boolean;
  dividerBefore?: boolean;
}

/**
 * Dock that enlarges icons near the pointer, after Magic UI Dock
 * (magicuidesign/portfolio) and Rauno Freiberg's interaction experiments.
 */
export const FloatingDock: React.FC<FloatingDockProps> = ({
  locale,
  theme,
  onToggleTheme,
  onOpenCommandPalette,
  onOpenResume,
}) => {
  const dockRef = useRef<HTMLDivElement | null>(null);
  const [mouseX, setMouseX] = useState<number | null>(null);

  const items: DockAction[] = [
    {
      id: 'home',
      label: locale === 'ja' ? 'トップ' : locale === 'zh' ? '顶部' : 'Top',
      icon: <Home size={18} strokeWidth={1.75} />,
      onClick: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
    },
    {
      id: 'projects',
      label: locale === 'ja' ? 'プロジェクト' : locale === 'zh' ? '项目' : 'Projects',
      icon: <FolderGit2 size={18} strokeWidth={1.75} />,
      onClick: () => document.getElementById('systems')?.scrollIntoView({ behavior: 'smooth' }),
    },
    {
      id: 'playground',
      label: locale === 'ja' ? 'シミュレーション' : locale === 'zh' ? '流程模拟' : 'Simulation',
      icon: <Workflow size={18} strokeWidth={1.75} />,
      onClick: () => document.getElementById('live-simulator')?.scrollIntoView({ behavior: 'smooth' }),
    },
    {
      id: 'notes',
      label: locale === 'ja' ? '設計ノート' : locale === 'zh' ? '设计笔记' : 'Notes',
      icon: <BookOpen size={18} strokeWidth={1.75} />,
      onClick: () => document.getElementById('engineering-rfcs')?.scrollIntoView({ behavior: 'smooth' }),
    },
    {
      id: 'resume',
      label: locale === 'ja' ? '職務経歴書' : locale === 'zh' ? '简历' : 'Resume',
      icon: <FileText size={18} strokeWidth={1.75} />,
      onClick: onOpenResume,
      dividerBefore: true,
    },
    {
      id: 'cmdk',
      label: locale === 'ja' ? '検索 (⌘K)' : locale === 'zh' ? '搜索 (⌘K)' : 'Search (⌘K)',
      icon: <Command size={18} strokeWidth={1.75} />,
      onClick: onOpenCommandPalette,
    },
    {
      id: 'github',
      label: 'GitHub',
      icon: <Github size={18} strokeWidth={1.75} />,
      href: PROFILE_CONFIG.githubProfileUrl,
      external: true,
    },
    {
      id: 'theme',
      label:
        theme === 'light'
          ? locale === 'ja'
            ? 'ダーク'
            : locale === 'zh'
              ? '深色'
              : 'Dark'
          : locale === 'ja'
            ? 'ライト'
            : locale === 'zh'
              ? '浅色'
              : 'Light',
      icon: theme === 'light' ? <Moon size={18} strokeWidth={1.75} /> : <Sun size={18} strokeWidth={1.75} />,
      onClick: onToggleTheme,
      dividerBefore: true,
    },
  ];

  const getScale = (elIndex: number, total: number): number => {
    if (mouseX === null || !dockRef.current) return 1;
    const dockEl = dockRef.current;
    const buttons = dockEl.querySelectorAll<HTMLElement>('[data-dock-item]');
    const target = buttons[elIndex];
    if (!target || total === 0) return 1;
    const rect = target.getBoundingClientRect();
    const center = rect.left + rect.width / 2;
    const dist = Math.abs(mouseX - center);
    const maxDist = 110;
    if (dist >= maxDist) return 1;
    const normalized = 1 - dist / maxDist;
    // Smooth cosine falloff like macOS dock magnification
    return 1 + 0.42 * (Math.cos((1 - normalized) * Math.PI) * 0.5 + 0.5);
  };

  return (
    <div className="dock-anchor no-print" role="navigation" aria-label={locale === 'ja' ? 'ページ内の移動' : locale === 'zh' ? '页面导航' : 'Page navigation'}>
      <div
        ref={dockRef}
        className="floating-dock"
        onMouseMove={(e) => setMouseX(e.clientX)}
        onMouseLeave={() => setMouseX(null)}
      >
        {items.map((item, idx) => {
          const scale = getScale(idx, items.length);
          const lift = (scale - 1) * -14;
          const size = Math.round(38 * scale);

          const sharedProps = {
            'data-dock-item': 'true',
            className: 'dock-btn',
            'aria-label': item.label,
            style: {
              width: `${size}px`,
              height: `${size}px`,
              transform: `translateY(${lift}px)`,
            } as React.CSSProperties,
          };

          return (
            <React.Fragment key={item.id}>
              {item.dividerBefore && <span className="dock-divider" aria-hidden="true" />}
              {item.href ? (
                <a
                  {...sharedProps}
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                >
                  <span className="dock-tooltip">{item.label}</span>
                  {item.icon}
                </a>
              ) : (
                <button type="button" {...sharedProps} onClick={item.onClick}>
                  <span className="dock-tooltip">{item.label}</span>
                  {item.icon}
                </button>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
