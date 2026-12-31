import type { Locale, TrilingualText } from '../config/profile.config';

export const UI_COPY = {
  actions: {
    printableResume: {
      en: 'Printable Resume / 简历 / 職務経歴書',
      zh: '单页打印简历 / Resume / 職務経歴書',
      ja: '印刷用1枚レジュメ / 職務経歴書',
    },
    resumeShort: {
      en: 'Resume',
      zh: '单页简历',
      ja: '職務経歴書',
    },
    openLiveStudio: {
      en: 'Open interactive demo ↗',
      zh: '打开在线演示 ↗',
      ja: 'デモを開く ↗',
    },
    sourceAndCi: {
      en: 'Source on GitHub ↗',
      zh: 'GitHub 源码 ↗',
      ja: 'GitHub ソース ↗',
    },
  },
  blueprintSection: {
    designRationale: {
      en: 'Design decision',
      zh: '设计取舍',
      ja: '設計上の判断',
    },
    naiveFailure: {
      en: 'What breaks in naive setups',
      zh: '常见朴素方案的问题',
      ja: '単純な実装で起きやすい問題',
    },
    coreModules: {
      en: 'Core modules',
      zh: '核心模块',
      ja: '主なモジュール',
    },
    benchmarkComparison: {
      en: 'Comparison vs. baseline (offline lab)',
      zh: '离线实验对比基线',
      ja: 'ベースライン比較（オフライン計測）',
    },
  },
  simulatorSection: {
    runButton: {
      en: 'Run pipeline walkthrough',
      zh: '运行请求流程演示',
      ja: '処理フローを再生',
    },
  },
  rfcSection: {
    modalLabels: {
      close: { en: 'Close (Esc)', zh: '关闭 (Esc)', ja: '閉じる (Esc)' },
      problemStatement: { en: '1. Problem statement', zh: '1. 问题描述', ja: '1. 背景と課題' },
      mathInvariant: { en: '2. Formula & invariant', zh: '2. 公式与不变量', ja: '2. 数式と不変条件' },
      referenceCode: { en: '3. Reference implementation', zh: '3. 参考实现片段', ja: '3. 実装パターン (Python)' },
      ablationTable: { en: '4. Offline comparison table', zh: '4. 离线实验对比表', ja: '4. オフライン比較表' },
      takeaways: { en: '5. Notes & takeaways', zh: '5. 关键结论', ja: '5. まとめ' },
    },
  },
  commandPalette: {
    placeholder: {
      en: 'Jump to kv-lab, trace-diff, projects, notes, language, or A4 resume...',
      zh: '搜索 kv-lab、trace-diff、项目、笔记、语言切换或 A4 简历...',
      ja: 'kv-lab・trace-diff・ノート・言語切替・A4職務経歴書を検索...',
    },
    noResults: {
      en: 'No matching commands.',
      zh: '没有匹配的命令。',
      ja: '一致するコマンドがありません。',
    },
    groups: {
      featured: { en: 'Featured Tools', zh: '主打工具', ja: '主力ツール' },
      studios: { en: 'Systems Lab Demos', zh: '实验仓库演示', ja: '実験ラボ' },
      actions: { en: 'Quick Actions', zh: '快捷操作', ja: 'クイック操作' },
      rfcs: { en: 'Engineering Notes', zh: '设计笔记', ja: '設計ノート' },
      language: { en: 'Language', zh: '语言切换', ja: '言語切替' },
      repos: { en: 'Repositories', zh: 'GitHub 仓库', ja: 'リポジトリ' },
    },
  },
  resumeModal: {
    toolbarTitle: {
      en: '1-Page A4 Resume Preview (Print to PDF)',
      zh: '单页 A4 简历预览（支持浏览器直接导出 PDF）',
      ja: 'A4・1枚 職務経歴書プレビュー（PDF保存対応）',
    },
    printButton: {
      en: 'Print / Save PDF',
      zh: '打印 / 导出 PDF',
      ja: '印刷 / PDF保存',
    },
    sections: {
      summary: { en: 'SUMMARY', zh: '简介', ja: '概要' },
      education: { en: 'EDUCATION', zh: '教育背景', ja: '学歴' },
      featured: {
        en: 'FEATURED ORIGINAL TOOLS (ZERO-DEPENDENCY PYTHON + WEB)',
        zh: '主打开源工具（零运行时依赖 Python 核心 + 交互式 Web）',
        ja: '主力オリジナルツール（依存ゼロPythonコア + Web UI）',
      },
      flagship: {
        en: 'SYSTEMS LAB (OFFLINE BENCHMARKS & SIMULATIONS)',
        zh: '系统实验仓库（离线评测与模拟）',
        ja: 'システム実験リポジトリ（オフライン検証・模擬）',
      },
      industry: {
        en: 'WORKSHOP',
        zh: '工作坊经历',
        ja: 'ワークショップ',
      },
      skills: {
        en: 'SKILLS & LANGUAGES',
        zh: '技术栈与语言',
        ja: '技術スタック・言語',
      },
    },
  },
} as const;

export function t(text: TrilingualText, locale: Locale): string {
  return text[locale];
}
