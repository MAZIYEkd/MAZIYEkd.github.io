import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  SkipForward,
  Terminal,
} from 'lucide-react';
import type { Locale } from '../config/profile.config';
import {
  SIMULATOR_SCENARIOS,
  type SimulatorScenario,
  type StageVerdict,
} from '../data/simulator.data';
import { UI_COPY, t } from '../data/ui.i18n';

interface PipelineSimulatorProps {
  locale: Locale;
}

function verdictPillClass(verdict: StageVerdict): string {
  switch (verdict) {
    case 'PASS':
      return 'pill-emerald';
    case 'MITIGATED':
      return 'pill-amber';
    case 'BLOCKED':
      return 'pill-rose';
    case 'SKIPPED':
      return 'pill-violet';
  }
}

function VerdictIcon({ verdict }: { verdict: StageVerdict }) {
  switch (verdict) {
    case 'PASS':
      return <CheckCircle2 size={13} style={{ color: 'var(--accent-emerald)' }} />;
    case 'MITIGATED':
      return <ShieldCheck size={13} style={{ color: 'var(--accent-amber)' }} />;
    case 'BLOCKED':
      return <ShieldAlert size={13} style={{ color: 'var(--accent-rose)' }} />;
    case 'SKIPPED':
      return <SkipForward size={13} style={{ color: 'var(--text-dim)' }} />;
  }
}

export const PipelineSimulator: React.FC<PipelineSimulatorProps> = ({ locale }) => {
  const [scenarioId, setScenarioId] = useState<SimulatorScenario['id']>('tech-arch');
  const [revealedCount, setRevealedCount] = useState<number>(5);
  const [inspectedStageIdx, setInspectedStageIdx] = useState<number>(2);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [hasRunOnce, setHasRunOnce] = useState<boolean>(false);
  const timersRef = useRef<number[]>([]);

  const scenario =
    SIMULATOR_SCENARIOS.find((s) => s.id === scenarioId) ?? SIMULATOR_SCENARIOS[0];

  const clearPendingTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearPendingTimers();
  }, []);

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
        if (idx === targetScenario.stages.length - 1) {
          setIsRunning(false);
        }
      }, (idx + 1) * 380);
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

  return (
    <section id="live-simulator" className="section-block">
      <div className="container-max">
        <div className="section-eyebrow mono">{t(UI_COPY.simulatorSection.eyebrow, locale)}</div>
        <h2 className="section-title">{t(UI_COPY.simulatorSection.title, locale)}</h2>
        <p className="section-subtitle">{t(UI_COPY.simulatorSection.subtitle, locale)}</p>

        <div className="simulator-shell">
          {/* 4 Sample Scenario Pickers */}
          <div className="scenario-tabs" role="tablist" aria-label="Live Pipeline Scenarios">
            {SIMULATOR_SCENARIOS.map((sc) => {
              const isActive = sc.id === scenario.id;
              return (
                <button
                  key={sc.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`scenario-tab ${isActive ? 'active' : ''}`}
                  onClick={() => handleSelectScenario(sc.id)}
                >
                  <div
                    className="mono"
                    style={{
                      fontSize: '10px',
                      fontWeight: 600,
                      color: isActive ? 'var(--accent-cyan)' : 'var(--text-dim)',
                      marginBottom: '4px',
                    }}
                  >
                    {sc.badge}
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 700 }}>{t(sc.label, locale)}</div>
                </button>
              );
            })}
          </div>

          {/* Prompt Console + Run Live End-to-End Trace Button */}
          <div className="prompt-console-bar">
            <div style={{ flex: '1 1 520px' }}>
              <div
                className="mono"
                style={{
                  fontSize: '10.5px',
                  fontWeight: 600,
                  color: 'var(--text-dim)',
                  marginBottom: '5px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Terminal size={12} style={{ color: 'var(--accent-cyan)' }} />
                <span>{t(UI_COPY.simulatorSection.inputPayloadLabel, locale)}</span>
              </div>
              <div
                className="mono"
                style={{
                  fontSize: '12.6px',
                  lineHeight: 1.55,
                  color: 'var(--text-primary)',
                }}
              >
                &gt; {t(scenario.promptText, locale)}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => triggerLiveTrace(scenario)}
                disabled={isRunning}
                style={{ whiteSpace: 'nowrap', opacity: isRunning ? 0.8 : 1 }}
              >
                {isRunning ? (
                  <>
                    <Activity size={15} />
                    <span>{t(UI_COPY.simulatorSection.runningButton, locale)}</span>
                  </>
                ) : hasRunOnce ? (
                  <>
                    <RotateCcw size={15} />
                    <span>{t(UI_COPY.simulatorSection.replayButton, locale)}</span>
                  </>
                ) : (
                  <>
                    <Play size={15} />
                    <span>{t(UI_COPY.simulatorSection.runButton, locale)}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Summary KPI Strip */}
          <div className="sim-kpi-strip">
            <div className="sim-kpi-box">
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '3px' }}>
                {t(UI_COPY.simulatorSection.metricsBar.totalLatency, locale)}
              </div>
              <div className="mono" style={{ fontSize: '17px', fontWeight: 700, color: 'var(--accent-cyan)' }}>
                {revealedCount === scenario.stages.length ? scenario.totalLatency : '...'}
              </div>
            </div>

            <div className="sim-kpi-box">
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '3px' }}>
                {t(UI_COPY.simulatorSection.metricsBar.tokenCost, locale)}
              </div>
              <div className="mono" style={{ fontSize: '16px', fontWeight: 700, color: 'var(--accent-emerald)' }}>
                {revealedCount === scenario.stages.length ? scenario.tokenCost : '...'}
              </div>
            </div>

            <div className="sim-kpi-box">
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '3px' }}>
                {t(UI_COPY.simulatorSection.metricsBar.securityVerdict, locale)}
              </div>
              <div>
                <span className={`code-pill mono pill-${scenario.verdictTone}`}>
                  {t(scenario.verdictBadge, locale)}
                </span>
              </div>
            </div>
          </div>

          {/* 5 Interactive Stage Cards */}
          <div className="sim-stages-grid">
            {scenario.stages.map((st, idx) => {
              const isRevealed = idx < revealedCount;
              const isSelected = idx === inspectedStageIdx;
              return (
                <button
                  key={st.stageId}
                  type="button"
                  className={`sim-stage-card ${isRevealed ? 'revealed' : ''} ${
                    isSelected ? 'active-stage' : ''
                  }`}
                  onClick={() => setInspectedStageIdx(idx)}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '6px',
                      marginBottom: '6px',
                    }}
                  >
                    <span className={`code-pill mono ${verdictPillClass(st.verdict)}`}>
                      {st.verdict}
                    </span>
                    <span className="mono" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      {st.durationMs}
                    </span>
                  </div>

                  <div
                    style={{
                      fontSize: '12.5px',
                      fontWeight: 700,
                      marginBottom: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                    }}
                  >
                    <VerdictIcon verdict={st.verdict} />
                    <span>{t(st.stageName, locale)}</span>
                  </div>

                  <div style={{ fontSize: '11.4px', lineHeight: 1.45, color: 'var(--text-muted)' }}>
                    {t(st.summary, locale)}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Bottom Split: Selected Stage JSON Telemetry + Final Grounded/Blocked Output */}
          <div className="sim-bottom-grid">
            <div>
              <div
                className="mono"
                style={{
                  fontSize: '10.5px',
                  fontWeight: 600,
                  color: 'var(--text-dim)',
                  marginBottom: '6px',
                }}
              >
                {t(UI_COPY.simulatorSection.stageInspectorLabel, locale)} — [{activeStage.subsystem}]
              </div>
              <pre className="json-viewer mono">
                {JSON.stringify(activeStage.telemetryJson, null, 2)}
              </pre>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '10px',
                padding: '15px 16px',
              }}
            >
              <div>
                <div
                  className="mono"
                  style={{
                    fontSize: '10.5px',
                    fontWeight: 600,
                    color: 'var(--accent-cyan)',
                    marginBottom: '8px',
                  }}
                >
                  EGRESS RESPONSE STREAM · {scenario.badge}
                </div>
                <p
                  style={{
                    margin: 0,
                    fontSize: '13.3px',
                    lineHeight: 1.62,
                    color: 'var(--text-primary)',
                  }}
                >
                  {t(scenario.finalOutput, locale)}
                </p>
              </div>

              <div
                className="mono"
                style={{
                  marginTop: '14px',
                  paddingTop: '10px',
                  borderTop: '1px solid var(--border-subtle)',
                  fontSize: '11px',
                  color: 'var(--text-dim)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}
              >
                <span>Sentinel p99: 0.856ms</span>
                <span>Prism NDCG@5: 0.9518</span>
                <span>Aegis DAG p50: 91.86ms</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
