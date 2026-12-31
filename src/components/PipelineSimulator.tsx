import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  SkipForward,
} from 'lucide-react';
import type { Locale, TrilingualText } from '../config/profile.config';
import {
  SIMULATOR_SCENARIOS,
  type SimulatorScenario,
  type StageVerdict,
} from '../data/simulator.data';
import { t } from '../data/ui.i18n';

const VERDICT_LABEL: Record<StageVerdict, TrilingualText> = {
  PASS: { en: 'Passed', zh: '放行', ja: '通過' },
  MITIGATED: { en: 'Handled', zh: '已处理', ja: '対処済み' },
  BLOCKED: { en: 'Blocked', zh: '拦截', ja: '遮断' },
  SKIPPED: { en: 'Skipped', zh: '跳过', ja: 'スキップ' },
};

interface PipelineSimulatorProps {
  locale: Locale;
}

function StageIcon({ verdict, revealed }: { verdict: StageVerdict; revealed: boolean }) {
  if (!revealed) return <Circle size={14} className="verdict-pending" />;
  switch (verdict) {
    case 'PASS':
      return <CheckCircle2 size={14} className="verdict-pass" />;
    case 'MITIGATED':
      return <ShieldCheck size={14} className="verdict-warn" />;
    case 'BLOCKED':
      return <ShieldAlert size={14} className="verdict-block" />;
    case 'SKIPPED':
      return <SkipForward size={14} className="verdict-skip" />;
  }
}

export const PipelineSimulator: React.FC<PipelineSimulatorProps> = ({ locale }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [scenarioId, setScenarioId] = useState<SimulatorScenario['id']>('tech-arch');
  const [revealedCount, setRevealedCount] = useState<number>(5);
  const [inspectedStageIdx, setInspectedStageIdx] = useState<number>(2);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [hasPlayed, setHasPlayed] = useState<boolean>(false);
  const [showJson, setShowJson] = useState<boolean>(false);
  const timersRef = useRef<number[]>([]);

  const scenario =
    SIMULATOR_SCENARIOS.find((s) => s.id === scenarioId) ?? SIMULATOR_SCENARIOS[0];

  const clearPendingTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearPendingTimers(), []);

  // The command palette opens the panel before it scrolls here.
  useEffect(() => {
    const open = () => setIsOpen(true);
    window.addEventListener('open-simulator', open);
    return () => window.removeEventListener('open-simulator', open);
  }, []);

  const playScript = (targetScenario: SimulatorScenario = scenario) => {
    clearPendingTimers();
    setIsPlaying(true);
    setHasPlayed(true);
    setRevealedCount(0);
    setInspectedStageIdx(0);

    targetScenario.stages.forEach((_, idx) => {
      const timerId = window.setTimeout(() => {
        setRevealedCount(idx + 1);
        setInspectedStageIdx(idx);
        if (idx === targetScenario.stages.length - 1) setIsPlaying(false);
      }, (idx + 1) * 320);
      timersRef.current.push(timerId);
    });
  };

  const handleSelectScenario = (nextId: SimulatorScenario['id']) => {
    clearPendingTimers();
    const nextScenario =
      SIMULATOR_SCENARIOS.find((s) => s.id === nextId) ?? SIMULATOR_SCENARIOS[0];
    setScenarioId(nextId);
    playScript(nextScenario);
  };

  const activeStage = scenario.stages[inspectedStageIdx] ?? scenario.stages[0];
  const isComplete = revealedCount === scenario.stages.length;

  return (
    <section id="live-simulator" className="editorial-section editorial-section-compact">
      <div className="page-col">
        <div className="collapsible-shell">
          <button
            type="button"
            className="collapsible-trigger"
            onClick={() => setIsOpen((v) => !v)}
            aria-expanded={isOpen}
          >
            <span className="collapsible-left">
              {isOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
              <span className="collapsible-title">
                {locale === 'ja' ? 'リクエストの流れ' : locale === 'zh' ? '一个请求怎么走完流程' : 'Walk through a request'}
              </span>
            </span>
            <span className="collapsible-meta">
              {locale === 'ja'
                ? 'sentinel → prism → aegis（シミュレーション）'
                : locale === 'zh'
                  ? 'sentinel → prism → aegis（模拟）'
                  : 'sentinel → prism → aegis (simulated)'}
            </span>
          </button>

          {isOpen && (
            <div className="collapsible-body">
              <p className="collapsible-lead">
                {locale === 'ja'
                  ? 'あらかじめ書いた内容をブラウザで再生するだけの画面です。Python のコードも LLM も呼び出しません。ルール名と動作はコードに合わせています。リクエストを選ぶと、各段階が何をするのか分かります。'
                  : locale === 'zh'
                    ? '这是事先写好的演示，只在浏览器里播放，不会调用 Python 代码，也不会调用 LLM。规则名和行为与代码一致。选一个请求，看每一步做什么。'
                    : 'This is a scripted animation that plays in your browser. It calls neither the Python code nor an LLM. Rule names and behaviour follow the code. Pick a request to see what each step does.'}
              </p>

              <div className="sandbox-card">
                {/* Request picker and play button */}
                <div className="sandbox-toolbar">
                  <div
                    className="seg-tabs"
                    role="tablist"
                    aria-label={locale === 'ja' ? 'リクエストの例' : locale === 'zh' ? '请求示例' : 'Example requests'}
                  >
                    {SIMULATOR_SCENARIOS.map((sc) => {
                      const active = sc.id === scenario.id;
                      return (
                        <button
                          key={sc.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          className={`seg-tab ${active ? 'active' : ''}`}
                          onClick={() => handleSelectScenario(sc.id)}
                        >
                          {t(sc.label, locale)}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    className="pill-btn pill-btn-dark"
                    onClick={() => playScript(scenario)}
                    disabled={isPlaying}
                  >
                    {hasPlayed ? <RotateCcw size={13} /> : <Play size={13} />}
                    <span>
                      {hasPlayed
                        ? locale === 'ja'
                          ? 'もう一度再生'
                          : locale === 'zh'
                            ? '重播'
                            : 'Replay'
                        : locale === 'ja'
                          ? '再生'
                          : locale === 'zh'
                            ? '播放'
                            : 'Play'}
                    </span>
                  </button>
                </div>

                {/* Request text */}
                <div className="sandbox-prompt">
                  <span className="sandbox-prompt-tag">
                    {locale === 'ja' ? '入力' : locale === 'zh' ? '输入' : 'Input'}
                  </span>
                  <span>{t(scenario.promptText, locale)}</span>
                </div>

                {/* Steps */}
                <div className="sandbox-steps">
                  {scenario.stages.map((st, idx) => {
                    const revealed = idx < revealedCount;
                    const selected = idx === inspectedStageIdx;
                    return (
                      <button
                        key={st.stageId}
                        type="button"
                        className={`sandbox-step-row ${selected ? 'selected' : ''} ${revealed ? 'revealed' : ''}`}
                        onClick={() => setInspectedStageIdx(idx)}
                      >
                        <StageIcon verdict={st.verdict} revealed={revealed} />
                        <span className="step-name">{t(st.stageName, locale)}</span>
                        <span className="step-summary">{revealed ? t(st.summary, locale) : ''}</span>
                        <span className="step-time">{revealed ? t(VERDICT_LABEL[st.verdict], locale) : ''}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Full text of the selected step: rows cut it short, and narrow screens hide it */}
                <p className="sandbox-output-text" style={{ minHeight: '3.2em', margin: '0 2px 12px' }}>
                  {inspectedStageIdx < revealedCount && (
                    <>
                      <strong>{t(activeStage.stageName, locale)}</strong> {t(activeStage.summary, locale)}
                    </>
                  )}
                </p>

                {/* Outcome */}
                <div className="sandbox-output" style={{ visibility: isComplete ? 'visible' : 'hidden' }}>
                  <div className="sandbox-output-meta">
                    <span className={`status-dot-tag tag-${scenario.verdictTone}`}>
                      {t(scenario.verdictBadge, locale)}
                    </span>
                    <span>
                      {locale === 'ja' ? 'あらかじめ書いた結果' : locale === 'zh' ? '事先写好的结果' : 'Scripted outcome'}
                    </span>
                  </div>
                  <p className="sandbox-output-text">{t(scenario.finalOutput, locale)}</p>
                </div>

                {/* Example output of the selected step, closed by default */}
                <div className="sandbox-json-wrap">
                  <button
                    type="button"
                    className="json-toggle"
                    aria-expanded={showJson}
                    onClick={() => setShowJson((v) => !v)}
                  >
                    {showJson ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                    <span>
                      {locale === 'ja'
                        ? `出力例（${activeStage.subsystem}）`
                        : locale === 'zh'
                          ? `输出示例（${activeStage.subsystem}）`
                          : `Example output (${activeStage.subsystem})`}
                    </span>
                  </button>
                  {showJson && (
                    <pre className="sandbox-json mono">
                      {JSON.stringify(activeStage.telemetryJson[locale], null, 2)}
                    </pre>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
