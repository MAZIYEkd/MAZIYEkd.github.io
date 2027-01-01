import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  BookOpen,
  Bus,
  Calculator,
  CloudLightning,
  FileText,
  GitBranch,
  Globe2,
  Home,
  Layers,
  Play,
  Search,
  SunMoon,
} from 'lucide-react';
import { PROFILE_CONFIG, type Locale } from '../config/profile.config';
import { ENGINEERING_RFCS, type EngineeringRfc } from '../data/rfcs.data';
import { UI_COPY, t } from '../data/ui.i18n';

interface CommandPaletteProps {
  isOpen: boolean;
  locale: Locale;
  onClose: () => void;
  onChangeLocale: (next: Locale) => void;
  onToggleTheme: () => void;
  onOpenResume: () => void;
  onOpenRfc: (rfc: EngineeringRfc) => void;
}

interface CommandItem {
  id: string;
  group: string;
  title: string;
  badge: string;
  keywords: string;
  icon: React.ReactNode;
  onSelect: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  locale,
  onClose,
  onChangeLocale,
  onToggleTheme,
  onOpenResume,
  onOpenRfc,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [isOpen]);

  const commands: CommandItem[] = useMemo(() => {
    const featuredGroup = t(UI_COPY.commandPalette.groups.featured, locale);
    const studioGroup = t(UI_COPY.commandPalette.groups.studios, locale);
    const actionGroup = t(UI_COPY.commandPalette.groups.actions, locale);
    const rfcGroup = t(UI_COPY.commandPalette.groups.rfcs, locale);
    const langGroup = t(UI_COPY.commandPalette.groups.language, locale);
    const repoGroup = t(UI_COPY.commandPalette.groups.repos, locale);
    const colon = locale === 'en' ? ': ' : '：';

    return [
      ...PROFILE_CONFIG.services.map((service) => ({
        id: `service-${service.id}`,
        group: t(UI_COPY.commandPalette.groups.services, locale),
        title: `${service.name}${colon}${t(service.category, locale)}`,
        badge: service.techStack[0],
        keywords: `${service.name} ${service.techStack.join(' ')} cloud aws google bus gtfs 公交 バス weather jma warning 警报 警報`,
        icon: service.id === 'kumamoto-bus-ontime' ? <Bus size={14} /> : <CloudLightning size={14} />,
        onSelect: () => {
          window.open(service.studioUrl ?? service.repoUrl, '_blank', 'noopener,noreferrer');
          onClose();
        },
      })),
      ...PROFILE_CONFIG.featuredTools.map((tool) => ({
        id: `featured-${tool.id}`,
        group: featuredGroup,
        title: `${tool.name}${colon}${t(tool.category, locale)}`,
        badge: t(UI_COPY.commandPalette.toolBadge, locale),
        keywords: `${tool.name} ${tool.id} ${tool.techStack.join(' ')} kv roofline pagedattention flamegraph otlp trace chrome`,
        icon: tool.id === 'kv-lab' ? <Calculator size={14} /> : <Activity size={14} />,
        onSelect: () => {
          window.open(tool.studioUrl, '_blank', 'noopener,noreferrer');
          onClose();
        },
      })),
      {
        id: 'jump-kv-calc',
        group: actionGroup,
        title: t(UI_COPY.commandPalette.calculator, locale),
        badge: t(UI_COPY.commandPalette.calculatorBadge, locale),
        keywords: 'kv cache vram h100 llama qwen deepseek mla roofline',
        icon: <Calculator size={14} />,
        onSelect: () => {
          onClose();
          document.getElementById('kv-calculator')?.scrollIntoView({ behavior: 'smooth' });
        },
      },
      {
        id: 'resume-a4',
        group: actionGroup,
        title: t(UI_COPY.actions.printableResume, locale),
        badge: 'A4',
        keywords: 'resume cv pdf print 简历 職務経歴書 履歴書 a4',
        icon: <FileText size={14} />,
        onSelect: () => {
          onClose();
          onOpenResume();
        },
      },
      {
        id: 'jump-simulator',
        group: actionGroup,
        title: t(UI_COPY.simulatorSection.runButton, locale),
        badge: t(UI_COPY.commandPalette.simulationBadge, locale),
        keywords: 'simulator walkthrough pipeline 追踪 トレース',
        icon: <Play size={14} />,
        onSelect: () => {
          onClose();
          window.dispatchEvent(new Event('open-simulator'));
          document.getElementById('live-simulator')?.scrollIntoView({ behavior: 'smooth' });
        },
      },
      {
        id: 'toggle-theme',
        group: actionGroup,
        title: t(UI_COPY.commandPalette.theme, locale),
        badge: t(UI_COPY.commandPalette.themeBadge, locale),
        keywords: 'theme dark light mode 主题 暗色 浅色 テーマ',
        icon: <SunMoon size={14} />,
        onSelect: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: 'go-home',
        group: actionGroup,
        title: t(UI_COPY.actions.backHome, locale),
        badge: '3D',
        keywords: 'home voyage webgl 3d 首页 トップ',
        icon: <Home size={14} />,
        onSelect: () => window.location.assign(PROFILE_CONFIG.homeUrl),
      },
      ...PROFILE_CONFIG.flagshipProjects.map((p) => ({
        id: `studio-${p.id}`,
        group: studioGroup,
        title: `${p.name}${colon}${t(p.category, locale)}`,
        badge: t(UI_COPY.commandPalette.demoBadge, locale),
        keywords: `${p.name} ${p.id} studio live demo ${p.techStack.join(' ')}`,
        icon: <Layers size={14} />,
        onSelect: () => {
          window.open(p.studioUrl, '_blank', 'noopener,noreferrer');
          onClose();
        },
      })),
      ...ENGINEERING_RFCS.map((rfc) => ({
        id: `rfc-${rfc.id}`,
        group: rfcGroup,
        title: t(rfc.title, locale),
        badge: rfc.subsystem,
        keywords: `${rfc.id} ${rfc.canonicalTitle} ${rfc.subsystem} rfc design note 设计笔记 設計ノート`,
        icon: <BookOpen size={14} />,
        onSelect: () => {
          onClose();
          onOpenRfc(rfc);
        },
      })),
      {
        id: 'lang-en',
        group: langGroup,
        title: 'English',
        badge: locale === 'en' ? t(UI_COPY.commandPalette.current, locale) : 'EN',
        keywords: 'english en language locale',
        icon: <Globe2 size={14} />,
        onSelect: () => {
          onChangeLocale('en');
          onClose();
        },
      },
      {
        id: 'lang-zh',
        group: langGroup,
        title: '中文',
        badge: locale === 'zh' ? t(UI_COPY.commandPalette.current, locale) : 'ZH',
        keywords: 'chinese zh 中文 汉语 language',
        icon: <Globe2 size={14} />,
        onSelect: () => {
          onChangeLocale('zh');
          onClose();
        },
      },
      {
        id: 'lang-ja',
        group: langGroup,
        title: '日本語',
        badge: locale === 'ja' ? t(UI_COPY.commandPalette.current, locale) : 'JA',
        keywords: 'japanese ja 日本語 language',
        icon: <Globe2 size={14} />,
        onSelect: () => {
          onChangeLocale('ja');
          onClose();
        },
      },
      {
        id: 'repo-profile',
        group: repoGroup,
        title: `${t(UI_COPY.commandPalette.githubProfile, locale)} @${PROFILE_CONFIG.githubHandle}`,
        badge: 'GitHub',
        keywords: `github profile ${PROFILE_CONFIG.githubHandle} ${PROFILE_CONFIG.alternateHandle}`,
        icon: <GitBranch size={14} />,
        onSelect: () => {
          window.open(PROFILE_CONFIG.githubProfileUrl, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
      ...PROFILE_CONFIG.additionalPrototypes.map((proto) => ({
        id: `repo-${proto.id}`,
        group: repoGroup,
        title: proto.name,
        badge: 'GitHub',
        keywords: 'tokyo gas workshop team f prototype 東京ガス 东京燃气',
        icon: <GitBranch size={14} />,
        onSelect: () => {
          window.open(proto.repoUrl, '_blank', 'noopener,noreferrer');
          onClose();
        },
      })),
    ];
  }, [locale, onChangeLocale, onClose, onOpenResume, onOpenRfc, onToggleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q),
    );
  }, [commands, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!isOpen) return null;

  const groupedEntries = filtered.reduce<Record<string, CommandItem[]>>((acc, item) => {
    if (!acc[item.group]) acc[item.group] = [];
    acc[item.group].push(item);
    return acc;
  }, {});

  let flatCursor = -1;

  return (
    <div
      className="modal-backdrop no-print"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={t(UI_COPY.commandPalette.title, locale)}
    >
      <div
        className="cmdk-panel"
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveIndex((prev) =>
              filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0,
            );
          } else if (e.key === 'Enter' && filtered[activeIndex]) {
            e.preventDefault();
            filtered[activeIndex].onSelect();
          }
        }}
      >
        <div className="cmdk-input-row">
          <Search size={16} style={{ color: 'var(--ink-subtle)' }} />
          <input
            ref={inputRef}
            type="text"
            className="cmdk-input"
            placeholder={t(UI_COPY.commandPalette.placeholder, locale)}
            aria-label={t(UI_COPY.commandPalette.placeholder, locale)}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <span className="kbd-badge mono">Esc</span>
        </div>

        <div className="cmdk-list">
          {filtered.length === 0 ? (
            <div style={{ padding: '24px', textAlign: 'center', fontSize: '13px', color: 'var(--ink-muted)' }}>
              {t(UI_COPY.commandPalette.noResults, locale)}
            </div>
          ) : (
            Object.entries(groupedEntries).map(([groupName, items]) => (
              <div key={groupName}>
                <div className="cmdk-group-title">{groupName}</div>
                {items.map((item) => {
                  flatCursor += 1;
                  const idx = flatCursor;
                  const isHighlighted = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`cmdk-item ${isHighlighted ? 'active' : ''}`}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={item.onSelect}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '9px' }}>
                        {item.icon}
                        <span>{item.title}</span>
                      </span>
                      <span className="kbd-badge mono">{item.badge}</span>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div
          className="mono"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            padding: '8px 14px',
            borderTop: '1px solid var(--border)',
            fontSize: '11px',
            color: 'var(--ink-subtle)',
            background: 'var(--bg-subtle)',
          }}
        >
          <span>{t(UI_COPY.commandPalette.keys, locale)}</span>
          <span>@{PROFILE_CONFIG.githubHandle}</span>
        </div>
      </div>
    </div>
  );
};
