import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Loader2,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  SkipForward,
} from 'lucide-react';
import type { Locale } from '../config/profile.config';
import {
  SIMULATOR_SCENARIOS,
  type SimulatorScenario,
  type StageVerdict,
} from '../data/simulator.data';
import { t } from '../data/ui.i18n';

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
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [hasRunOnce, setHasRunOnce] = useState<boolean>(false);
  const [showJson, setShowJson] = useState<boolean>(false);
  const timersRef = useRef<number[]>([]);

  const scenario =
    SIMULATOR_SCENARIOS.find((s) => s.id === scenarioId) ?? SIMULATOR_SCENARIOS[0];

  const clearPendingTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearPendingTimers(), []);

  const triggerLiveTrace = (targetScenario: SimulatorScenario = scenario) => {
    clearPendingTimers();
    setIsRunning(true);
    setHasRunOnce(true);
    setRevealedCount(0);
    setInspectedStageIdx(0);

    targetScenario.stages.forEach((_, idx) => {
      const timerId = window.setTimeout(() => {
        setRevealedCount(idx + 1);
        setInspectedStageIdx(idx);
        if (idx === targetScenario.stages.length - 1) setIsRunning(false);
      }, (idx + 1) * 320);
      timersRef.current.push(timerId);
    });
  };

  const handleSelectScenario = (nextId: SimulatorScenario['id']) => {
    clearPendingTimers();
    const nextScenario =
      SIMULATOR_SCENARIOS.find((s) => s.id === nextId) ?? SIMULATOR_SCENARIOS[0];
    setScenarioId(nextId);
    triggerLiveTrace(nextScenario);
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
                {locale === 'ja'
                  ? '補足：リクエスト処理フローの再生デモ'
                  : locale === 'zh'
                    ? '扩展：请求生命周期回放演示'
                    : 'Also: request lifecycle walkthrough'}
              </span>
            </span>
            <span className="collapsible-meta mono">
              {locale === 'ja'
                ? 'sentinel → prism → aegis（模擬トレース）'
                : locale === 'zh'
                  ? 'sentinel → prism → aegis（模拟回放）'
                  : 'sentinel → prism → aegis (simulated)'}
            </span>
          </button>

          {isOpen && (
            <div className="collapsible-body">
              <p className="collapsible-lead">
                {locale === 'ja'
                  ? '4つのリクエストを選び、ガードレール・ハイブリッド検索・DAG実行をどう通過するかを確認できます（ブラウザ上の決定論的シミュレーション）。'
                  : locale === 'zh'
                    ? '选择四个典型场景之一，观察请求如何经过规则护栏、混合检索和 DAG 执行（浏览器端确定性模拟）。'
                    : 'Pick one of four scenarios to replay how a request moves through rule-based guardrails, hybrid retrieval, and DAG execution (deterministic browser simulation).'}
              </p>

              <div className="sandbox-card">
                <div className="sandbox-toolbar">
                  <div className="seg-tabs" role="tablist" aria-label="Scenarios">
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
                    onClick={() => triggerLiveTrace(scenario)}
                    disabled={isRunning}
                  >
                    {isRunning ? (
                      <>
                        <Loader2 size={13} className="spin" />
                        <span>{locale === 'ja' ? '実行中' : locale === 'zh' ? '运行中' : 'Running'}</span>
                      </>
                    ) : hasRunOnce ? (
                      <>
                        <RotateCcw size={13} />
                        <span>{locale === 'ja' ? '再実行' : locale === 'zh' ? '重播' : 'Replay'}</span>
                      </>
                    ) : (
                      <>
                        <Play size={13} />
                        <span>{locale === 'ja' ? '実行' : locale === 'zh' ? '运行' : 'Run'}</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="sandbox-prompt">
                  <span className="sandbox-prompt-tag mono">INPUT</span>
                  <span>{t(scenario.promptText, locale)}</span>
                </div>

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
                        <span className="step-summary">{t(st.summary, locale)}</span>
                        <span className="step-time mono">{revealed ? st.durationMs : '—'}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="sandbox-output">
                  <div className="sandbox-output-meta mono">
                    <span className={`status-dot-tag tag-${scenario.verdictTone}`}>
                      {t(scenario.verdictBadge, locale)}
                    </span>
                    <span>
                      {isComplete ? scenario.totalLatency : '...'} · {isComplete ? scenario.tokenCost : '...'}
                    </span>
                  </div>
                  <p className="sandbox-output-text">{t(scenario.finalOutput, locale)}</p>
                </div>

                <div className="sandbox-json-wrap">
                  <button
                    type="button"
                    className="json-toggle mono"
                    onClick={() => setShowJson((v) => !v)}
                  >
                    {showJson ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                    <span>
                      {locale === 'ja'
                        ? `詳細JSON (${activeStage.subsystem})`
                        : locale === 'zh'
                          ? `查看阶段 JSON (${activeStage.subsystem})`
                          : `Inspect JSON · ${activeStage.subsystem}`}
                    </span>
                  </button>
                  {showJson && (
                    <pre className="sandbox-json mono">
                      {JSON.stringify(activeStage.telemetryJson, null, 2)}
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
