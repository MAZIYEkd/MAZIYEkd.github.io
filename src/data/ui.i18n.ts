import type { Locale, SpokenLanguage, TrilingualText } from '../config/profile.config';

/** Labels shared by the text version, its dialogs and the resume. */
export const UI_COPY = {
  page: {
    title: {
      en: 'MA ZIYE, projects and resume',
      zh: 'MA ZIYE 的项目与简历',
      ja: 'MA ZIYE プロジェクトと職務経歴書',
    },
  },
  actions: {
    printableResume: {
      en: 'Open resume (A4, printable)',
      zh: '打开简历（A4，可打印）',
      ja: '職務経歴書を開く（A4、印刷可）',
    },
    resumeShort: { en: 'Resume', zh: '简历', ja: '職務経歴書' },
    openLiveStudio: { en: 'Open live demo', zh: '打开在线演示', ja: 'デモを開く' },
    sourceAndCi: { en: 'View source', zh: '查看源码', ja: 'ソースコード' },
    sourceShort: { en: 'Source', zh: '源码', ja: 'ソース' },
    evidence: { en: 'Evaluation', zh: '评测', ja: '評価結果' },
    checks: { en: 'Checks', zh: '核对记录', ja: '検証記録' },
    home: { en: '3D home page', zh: '3D 首页', ja: '3D トップページ' },
    backHome: { en: 'Back to the 3D home page', zh: '返回 3D 首页', ja: '3D トップページへ戻る' },
    language: { en: 'Language', zh: '语言', ja: '言語' },
    toDark: { en: 'Switch to dark theme', zh: '切换到深色', ja: 'ダークテーマに切り替え' },
    toLight: { en: 'Switch to light theme', zh: '切换到浅色', ja: 'ライトテーマに切り替え' },
    copyHandle: { en: 'Copy GitHub handle', zh: '复制 GitHub 用户名', ja: 'GitHub のユーザー名をコピー' },
    copied: { en: 'Copied', zh: '已复制', ja: 'コピーしました' },
  },
  blueprintSection: {
    designRationale: { en: 'Why it works this way', zh: '为什么这样设计', ja: '設計の理由' },
    naiveFailure: { en: 'What goes wrong without it', zh: '不这样做会怎样', ja: 'これがない場合の問題' },
    coreModules: { en: 'Where the code is', zh: '对应代码', ja: '該当するコード' },
    benchmarkComparison: { en: 'Measured comparison', zh: '对比结果', ja: '比較結果' },
  },
  simulatorSection: {
    runButton: {
      en: 'Go to the pipeline simulation',
      zh: '跳到流程模拟',
      ja: 'パイプラインのシミュレーションへ',
    },
  },
  rfcSection: {
    modalLabels: {
      close: { en: 'Close', zh: '关闭', ja: '閉じる' },
      problemStatement: { en: 'Problem', zh: '问题', ja: '課題' },
      mathInvariant: { en: 'Formulation', zh: '公式', ja: '定式化' },
      referenceCode: { en: 'Implementation', zh: '实现', ja: '実装' },
      ablationTable: { en: 'Results', zh: '测试结果', ja: '測定結果' },
      takeaways: { en: 'Takeaways', zh: '结论', ja: 'まとめ' },
    },
  },
  commandPalette: {
    title: { en: 'Search and jump', zh: '搜索与跳转', ja: '検索と移動' },
    placeholder: {
      en: 'Search projects, notes, language, theme or resume',
      zh: '搜索项目、笔记、语言、主题或简历',
      ja: 'プロジェクト、設計ノート、言語、テーマ、職務経歴書を検索',
    },
    noResults: { en: 'Nothing matches.', zh: '没有匹配的结果。', ja: '一致する項目がありません。' },
    keys: {
      en: '↑↓ move, Enter open, Esc close',
      zh: '↑↓ 选择，Enter 打开，Esc 关闭',
      ja: '↑↓ で選択、Enter で開く、Esc で閉じる',
    },
    calculator: {
      en: 'Go to the KV-cache calculator',
      zh: '跳到 KV 缓存计算器',
      ja: 'KV キャッシュの計算へ',
    },
    theme: {
      en: 'Switch between light and dark',
      zh: '切换浅色或深色',
      ja: 'ライトとダークを切り替える',
    },
    themeBadge: { en: 'Theme', zh: '主题', ja: 'テーマ' },
    calculatorBadge: { en: 'Calculator', zh: '计算器', ja: '計算' },
    simulationBadge: { en: 'Simulation', zh: '模拟', ja: 'シミュレーション' },
    toolBadge: { en: 'Tool', zh: '工具', ja: 'ツール' },
    demoBadge: { en: 'Demo', zh: '演示', ja: 'デモ' },
    current: { en: 'Current', zh: '当前', ja: '表示中' },
    githubProfile: { en: 'GitHub profile', zh: 'GitHub 主页', ja: 'GitHub プロフィール' },
    groups: {
      services: { en: 'Cloud services', zh: '云服务', ja: 'クラウドサービス' },
      featured: { en: 'Tools', zh: '工具', ja: 'ツール' },
      studios: { en: 'Demos', zh: '在线演示', ja: 'デモ' },
      actions: { en: 'Actions', zh: '操作', ja: '操作' },
      rfcs: { en: 'Design notes', zh: '设计笔记', ja: '設計ノート' },
      language: { en: 'Language', zh: '语言', ja: '表示言語' },
      repos: { en: 'Repositories', zh: '仓库', ja: 'リポジトリ' },
    },
  },
  resumeModal: {
    toolbarTitle: { en: 'Resume, A4', zh: '简历（A4）', ja: '職務経歴書（A4）' },
    printButton: { en: 'Print or save as PDF', zh: '打印或存为 PDF', ja: '印刷 / PDF で保存' },
    sections: {
      summary: { en: 'Summary', zh: '概要', ja: '概要' },
      services: { en: 'Cloud services', zh: '云服务', ja: 'クラウドサービス' },
      education: { en: 'Education', zh: '教育背景', ja: '学歴' },
      featured: { en: 'Tools', zh: '工具', ja: 'ツール' },
      flagship: {
        en: 'Experiments (re-tested 2026-12-31)',
        zh: '实验项目（2026-12-31 重新评测）',
        ja: '検証用プロジェクト（2026-12-31 に再評価）',
      },
      workshop: { en: 'Workshop', zh: '工作坊', ja: 'ワークショップ' },
      skills: { en: 'Skills and languages', zh: '技能与语言', ja: '技術・語学' },
      languages: { en: 'Languages', zh: '语言', ja: '語学' },
    },
  },
} as const;

export function t(text: TrilingualText, locale: Locale): string {
  return text[locale];
}

/** "Chinese (native)", with the brackets each language uses. */
export function spokenLanguage(lang: SpokenLanguage, locale: Locale): string {
  const name = t(lang.label, locale);
  return locale === 'en' ? `${name} (${t(lang.level, locale)})` : `${name}（${t(lang.level, locale)}）`;
}
