import type { Locale, TrilingualText } from '../config/profile.config';

export const UI_COPY = {
  suiteHeaderTag: {
    en: 'UNIFIED AI INFRASTRUCTURE SUITE',
    zh: '生产级 AI 基础设施全景套件',
    ja: '統合AIインフラストラクチャ・スイート',
  },
  navSections: {
    systems: { en: 'Systems', zh: '核心系统', ja: '主要基盤' },
    architecture: { en: 'Blueprint', zh: '架构蓝图', ja: '全体設計' },
    simulator: { en: 'Live Trace', zh: '实时追踪', ja: '実演トレース' },
    rfcs: { en: 'Engineering RFCs', zh: '技术专栏 RFC', ja: '設計RFC' },
    profile: { en: 'Profile & Skills', zh: '履历与技能', ja: '経歴・スキル' },
  },
  actions: {
    launchStudios: {
      en: 'Launch Interactive Studios',
      zh: '启动交互式工作台',
      ja: 'ライブStudioを起動',
    },
    printableResume: {
      en: 'Printable Resume / 简历 / 職務経歴書',
      zh: '单页打印简历 / Resume / 職務経歴書',
      ja: '印刷用1枚レジュメ / 職務経歴書',
    },
    resumeShort: {
      en: 'Resume PDF',
      zh: '单页简历',
      ja: '職務経歴書',
    },
    openLiveStudio: {
      en: 'Open Live Studio ↗',
      zh: '打开在线工作台 ↗',
      ja: 'ライブStudioを開く ↗',
    },
    sourceAndCi: {
      en: 'Source & CI ↗',
      zh: '源码与 CI ↗',
      ja: 'ソース & CI ↗',
    },
    viewRepo: {
      en: 'GitHub Repository ↗',
      zh: 'GitHub 仓库 ↗',
      ja: 'GitHubリポジトリ ↗',
    },
    commandPaletteHint: {
      en: 'Command Palette',
      zh: '全局命令面板',
      ja: 'コマンドパレット',
    },
    themeToggleDark: {
      en: 'Switch to Light Paper Theme',
      zh: '切换至浅色纸感主题',
      ja: 'ライトテーマへ切替',
    },
    themeToggleLight: {
      en: 'Switch to Obsidian Dark Theme',
      zh: '切换至曜石暗色主题',
      ja: 'ダークテーマへ切替',
    },
  },
  hero: {
    aliasPrefix: {
      en: 'also known as',
      zh: '常用别名',
      ja: '別名義',
    },
    telemetryRibbonTitle: {
      en: 'VERIFIED BENCHMARK TELEMETRY · MEASURED IN AUTOMATED CI HARNESSES',
      zh: '实测基准遥测指标 · 全部由自动化 CI 评测流水线确定性复现',
      ja: '検証済み定量テレメトリ · 自動CIベンチマークハーネスによる実測値',
    },
  },
  systemsSection: {
    eyebrow: {
      en: '01 · FLAGSHIP PRODUCTION REPOSITORIES',
      zh: '01 · 三大旗舰级生产系统仓库',
      ja: '01 · フラッグシップ本番AI基盤リポジトリ',
    },
    title: {
      en: 'Three Orthogonal Layers of Production LLM Reliability',
      zh: '构建可靠大模型系统的三层正交工程底座',
      ja: '本番LLMシステムの信頼性を支える3層の直交エンジニアリング基盤',
    },
    subtitle: {
      en: 'Each repository pairs a deterministic Python 3.11 / FastAPI engine and reproducible benchmark suite with an interactive zero-backend browser studio deployed on GitHub Pages.',
      zh: '每个独立仓库均包含 Python 3.11 / FastAPI 核心引擎、可复现消融基准与 pytest 自动化回归套件，并部署了零后端依赖的交互式 GitHub Pages 在线工作台。',
      ja: '全リポジトリにPython 3.11 / FastAPIコアエンジン、再現可能な定量ベンチマーク、pytest自動検証を備え、GitHub Pages上で即座に試せる対話型Studioを公開。',
    },
    prototypeHeader: {
      en: 'RAPID ENTERPRISE PROTOTYPING & TEAM SPRINT',
      zh: '企业实战工作坊与敏捷全栈原型',
      ja: '企業ワークショップ迅速プロトタイピング実績',
    },
  },
  blueprintSection: {
    eyebrow: {
      en: '02 · END-TO-END AI STACK ARCHITECTURE BLUEPRINT',
      zh: '02 · 端到端 AI 技术栈交互式架构蓝图',
      ja: '02 · エンドツーエンドAIスタック全体アーキテクチャ設計図',
    },
    title: {
      en: 'Interactive Subsystem Pipeline & Trade-Off Inspector',
      zh: '全链路子系统流水线与工程权衡剖析器',
      ja: 'インタラクティブ・サブシステムパイプライン＆設計トレードオフ解析',
    },
    subtitle: {
      en: 'Click any stage in the request lifecycle below to inspect why naive architectures fail, which core Python/TS modules enforce invariants, and measured ablation deltas.',
      zh: '点击下方请求生命周期中的任意子系统节点，深入查看传统方案的失效模式、核心 Python/TS 模块实现以及实测基准对比条形图。',
      ja: 'リクエスト処理パイプラインの各ステージをクリックすると、従来設計の課題、中核Python/TSモジュール、実測ベンチマーク比較を確認できます。',
    },
    designRationale: {
      en: 'Staff Architecture Decision & Invariant',
      zh: '核心架构决策与系统不变量',
      ja: 'アーキテクチャ設計判断とシステム不変条件',
    },
    naiveFailure: {
      en: 'Naive Baseline Failure Mode',
      zh: '传统朴素基线的典型失效模式',
      ja: '従来ベースラインの失敗モード',
    },
    coreModules: {
      en: 'Core Python & TypeScript Modules',
      zh: '核心 Python 与 TypeScript 实现模块',
      ja: '中核 Python / TypeScript モジュール',
    },
    benchmarkComparison: {
      en: 'Measured Ablation vs. Baseline',
      zh: '实测消融指标 vs. 传统基线',
      ja: '実測アブレーション比較（対ベースライン）',
    },
  },
  simulatorSection: {
    eyebrow: {
      en: '03 · EMBEDDED 10-SECOND LIVE PIPELINE SIMULATOR',
      zh: '03 · 10秒端到端实时全链路追踪模拟器',
      ja: '03 · 10秒エンドツーエンド・ライブパイプラインシミュレータ',
    },
    title: {
      en: 'Execute a Deterministic Trace Across Sentinel → Prism → Aegis',
      zh: '在主页直接运行 Sentinel → Prism → Aegis 全链路确定性追踪',
      ja: 'Sentinel → Prism → Aegis 横断の決定論的ライブトレースを実行',
    },
    subtitle: {
      en: 'Pick one of four production scenarios—including adversarial OWASP prompt injection, Luhn PII tokenization, CJK hybrid retrieval, and HTTP-429 fault failover—and inspect live stage packets.',
      zh: '任选四种典型生产流量（技术架构跨语言查询、OWASP 提示词注入与 SSRF 攻击、含 Luhn 信用卡 PII 企业工单、高并发 15% 429 故障多智能体研究），一键观测各阶段微秒/毫秒级响应载荷。',
      ja: '技術クエリ、OWASPプロンプト注入＋SSRF攻撃、Luhn検証付きPII業務タスク、15% HTTP-429障害下の並列エージェント調査の4シナリオを選択し、各段のJSONテレメトリを即座に検証できます。',
    },
    runButton: {
      en: 'Run Live End-to-End Trace',
      zh: '运行端到端实时追踪',
      ja: 'ライブE2Eトレースを実行',
    },
    runningButton: {
      en: 'Tracing Pipeline Stages...',
      zh: '正在逐级追踪流水线...',
      ja: 'パイプライン実行中...',
    },
    replayButton: {
      en: 'Re-Run Live Trace',
      zh: '重新运行实时追踪',
      ja: 'トレースを再実行',
    },
    inputPayloadLabel: {
      en: 'INGRESS REQUEST PAYLOAD',
      zh: '入站请求原始载荷 (Ingress Payload)',
      ja: '入力リクエストペイロード',
    },
    stageInspectorLabel: {
      en: 'STRUCTURED STAGE TELEMETRY PACKET (CLICK ANY STAGE NODE)',
      zh: '阶段结构化遥测数据包（点击任意阶段节点切换查看）',
      ja: 'ステージ構造化テレメトリパケット（各ステージをクリックして切替）',
    },
    metricsBar: {
      totalLatency: { en: 'Total Pipeline Latency', zh: '全链路总耗时', ja: '総パイプライン遅延' },
      tokenCost: { en: 'Effective Token Cost', zh: '实际 Token 成本', ja: '実効トークンコスト' },
      securityVerdict: { en: 'Security & Grounding Verdict', zh: '安全与忠实度判定', ja: '安全性・根拠検証判定' },
    },
  },
  rfcSection: {
    eyebrow: {
      en: '04 · STAFF-LEVEL ENGINEERING RFCs & ABLATION STUDIES',
      zh: '04 · 深度架构设计文档 (RFC) 与消融实验报告',
      ja: '04 · スタッフレベル技術設計RFC・アブレーション研究',
    },
    title: {
      en: 'Mathematical Formulations, State Machines & Measured Trade-Offs',
      zh: '数学建模、确定性状态机与生产级性能权衡',
      ja: '数理定式化・決定論的状態機械・定量トレードオフ分析',
    },
    subtitle: {
      en: 'Deep-dive technical memos documenting why each subsystem was architected the way it is—complete with rank-fusion equations, circuit-breaker invariants, and full CI ablation tables.',
      zh: '详尽记录三大系统背后的核心推导：为什么线性分数混合会失效、扇出 DAG 中的尾延迟放大如何抑制、以及如何在亚毫秒预算内完成无损 PII 还原。',
      ja: 'スコア較正ドリフトを防ぐRRF数理、並列DAGにおける3状態サーキットブレーカー設計、サブミリ秒可逆PIIボールトなど、設計根拠と実測比較表を公開。',
    },
    readRfcCta: {
      en: 'Read Full RFC & Ablation Table →',
      zh: '阅读完整 RFC 与消融数据表 →',
      ja: 'RFC全文とアブレーション表を読む →',
    },
    modalLabels: {
      close: { en: 'Close (Esc)', zh: '关闭 (Esc)', ja: '閉じる (Esc)' },
      problemStatement: { en: '1. Problem Statement & Production Failure Mode', zh: '1. 问题定义与生产环境失效模式', ja: '1. 問題定義と本番環境における失敗モード' },
      mathInvariant: { en: '2. Formal Formulation & System Invariant', zh: '2. 数学形式化建模与系统不变量', ja: '2. 数理定式化とシステム不変条件' },
      referenceCode: { en: '3. Core Production Implementation Pattern', zh: '3. 核心生产代码实现模式', ja: '3. コア実装パターン (Python 3.11)' },
      ablationTable: { en: '4. Verified CI Benchmark Ablation Table', zh: '4. 自动化 CI 实测消融对比表', ja: '4. 自動CI検証済みアブレーション比較表' },
      takeaways: { en: '5. Key Engineering Takeaways', zh: '5. 关键工程实践结论', ja: '5. 設計上の重要テイクアウェイ' },
    },
  },
  profileSection: {
    eyebrow: {
      en: '05 · TECHNICAL MATRIX & ACADEMIC / INDUSTRY BACKGROUND',
      zh: '05 · 技术能力矩阵与学术 / 产业履历',
      ja: '05 · 技術スキルマトリクス・学術研究＆産業開発経歴',
    },
    title: {
      en: 'Full-Stack AI Systems Engineering from Fukuoka & Tokyo',
      zh: '扎根九州大学与日本产业一线的全栈 AI 系统工程',
      ja: '九州大学大学院での研究と産業プロトタイピングを横断する実装力',
    },
    timelineHeading: {
      en: 'Education & Rapid Industry Prototyping',
      zh: '教育背景与企业实战经历',
      ja: '学歴・研究および企業ワークショップ実績',
    },
    languagesHeading: {
      en: 'Trilingual Engineering Communication',
      zh: '三语跨文化工程协作能力',
      ja: '3言語エンジニアリング協業スキル (EN / 中文 / 日本語)',
    },
    configCalloutTitle: {
      en: 'Single-File Identity Architecture (`src/config/profile.config.ts`)',
      zh: '单文件身份配置架构 (`src/config/profile.config.ts`)',
      ja: '単一ファイル・アイデンティティ設定 (`src/config/profile.config.ts`)',
    },
    configCalloutBody: {
      en: 'Engineered with strict separation between trilingual UI presentation and identity metadata—updating handle, alias, university, or contact links propagates across all studios and the printable A4 resume at compile time.',
      zh: '采用身份元数据与三语视图严格解耦的编译期类型安全架构——修改姓名、GitHub 账号、别名或邮箱即可一键同步更新全站导航与 A4 打印版简历。',
      ja: 'UI層とアイデンティティ定義を型安全に分離。氏名・GitHubハンドル・連絡先を1ファイルで変更するだけで、全ナビゲーションとA4印刷用職務経歴書へ即時反映されます。',
    },
  },
  commandPalette: {
    placeholder: {
      en: 'Jump to live studio, RFC, language (EN/中文/日本語), theme, or printable A4 resume...',
      zh: '搜索并跳转至在线工作台、RFC 专栏、语言切换 (EN/中文/日本語)、主题或 A4 简历...',
      ja: 'Studio起動、技術RFC、言語切替 (EN/中文/日本語)、テーマ、A4職務経歴書を検索...',
    },
    noResults: {
      en: 'No matching commands found.',
      zh: '未找到匹配的命令或页面节点。',
      ja: '一致するコマンドが見つかりません。',
    },
    groups: {
      studios: { en: 'Live Interactive Studios', zh: '在线交互式工作台', ja: 'ライブ対話型Studio' },
      actions: { en: 'Quick Actions & Printable A4 Resume', zh: '快捷操作与单页 A4 简历', ja: 'クイック操作・A4印刷用レジュメ' },
      rfcs: { en: 'Staff Engineering RFCs', zh: '深度架构 RFC 专栏', ja: '技術設計RFC・ケーススタディ' },
      language: { en: 'Trilingual Switcher', zh: '三语即时切换', ja: '表示言語の切り替え' },
      repos: { en: 'GitHub Source Repositories', zh: 'GitHub 源码仓库', ja: 'GitHubソースリポジトリ' },
    },
  },
  resumeModal: {
    toolbarTitle: {
      en: '1-Page A4 Engineering Resume Preview (ATS-Clean `@media print`)',
      zh: '单页 A4 工程简历预览（支持浏览器直接导出高清无边距 PDF）',
      ja: 'A4・1枚エンジニアリング職務経歴書プレビュー（PDF保存・印刷最適化）',
    },
    printButton: {
      en: 'Print / Save PDF',
      zh: '打印 / 导出 PDF',
      ja: '印刷 / PDFとして保存',
    },
    sections: {
      summary: { en: 'ENGINEERING SUMMARY', zh: '个人工程简介', ja: '職務要約・エンジニアリング概要' },
      education: { en: 'EDUCATION', zh: '教育背景', ja: '学歴・研究領域' },
      flagship: {
        en: 'FLAGSHIP AI INFRASTRUCTURE SYSTEMS (OPEN SOURCE · VERIFIED CI BENCHMARKS)',
        zh: '核心开源 AI 基础设施项目（配备自动化 CI 测试与可复现基准指标）',
        ja: '主要AIインフラ開発実績（OSS公開・自動CIベンチマーク検証済み）',
      },
      industry: {
        en: 'INDUSTRY WORKSHOP & RAPID PROTOTYPING',
        zh: '企业实战工作坊与敏捷开发经历',
        ja: '産業ワークショップ・迅速プロトタイピング開発',
      },
      skills: {
        en: 'TECHNICAL SKILLS & LANGUAGES',
        zh: '技术栈与工作语言',
        ja: '技術スタック・使用言語',
      },
    },
  },
} as const;

export function t(text: TrilingualText, locale: Locale): string {
  return text[locale];
}
