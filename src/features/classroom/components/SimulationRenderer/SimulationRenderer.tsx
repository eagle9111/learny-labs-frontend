'use client';

import { MobileSimulationPreview } from './MobileSimulationPreview';
import { CodeNodeRenderer } from '../CodeNodeRenderer/CodeNodeRenderer';
import { useEffect } from 'react';
import { Play, Pause, Sliders, Activity, Atom, Maximize2, Minimize2, RotateCcw, ChevronRight, Volume2 } from 'lucide-react';
import {
  SimulationRendererProps,
  SimulationControlParam,
} from './types/simulation.types';
export type { SimulationRendererProps, SimulationControlParam };
import { useSimulationRenderer } from './hooks/useSimulationRenderer';
import styles from './SimulationRenderer.module.css';

const CanvasSimulationRenderer: React.FC<SimulationRendererProps> = ({ content, mode = 'preview', itemId, tutorEnabled = true, onRuntimeStatus }) => {
  const {
    iframeRef,
    containerRef,
    payload,
    actionParams,
    inputParams,
    paramValues,
    isPlaying,
    hasAnimation,
    isFullscreen,
    sandboxSrcDoc,
    handleSliderChange,
    handleToggleChange,
    handleRadioChange,
    handleActionClick,
    runtimeError,
    runtimeStatus,
    lesson,
    togglePlay,
    toggleFullscreen,
    resetSimulation,
    explainSimulation,
  } = useSimulationRenderer(content, itemId, tutorEnabled);

  useEffect(() => { onRuntimeStatus?.(runtimeStatus); }, [onRuntimeStatus, runtimeStatus]);

  const playbackDisabled = runtimeStatus !== 'running' || lesson?.complete === true;

  const modeClass =
    mode === 'compact'
      ? styles.containerCompact
      : mode === 'full'
        ? styles.containerFull
        : styles.containerPreview;

  return (
    <div
      ref={containerRef}
      data-simulation-shell
      data-runtime-status={runtimeStatus}
      className={`${styles.container} ${modeClass} ${isFullscreen ? styles.containerFullscreen : ''}`}
    >
      {runtimeStatus !== 'running' && (
        <div className={styles.preparationNotice} role={runtimeError ? 'alert' : 'status'}>
          <span>{runtimeError ? 'We couldn’t prepare this simulation.' : 'Preparing your interactive simulation…'}</span>
          {runtimeError && <button type="button" className={styles.retryButton} onClick={resetSimulation}>Retry</button>}
        </div>
      )}
      {/* Reveal the workbench only after the sandbox confirms a visible frame. */}
      <div data-simulation-header className={styles.header} hidden={runtimeStatus !== 'running'}>
        <div className={styles.titleGroup}>
          <Atom size={18} className={styles.titleIcon} />
          <h3 className={styles.title}>{payload.title}</h3>
        </div>

        <div className={styles.actions}>
          {hasAnimation && (
            <>
              <button
                type="button"
                className={styles.iconBtn}
                onClick={togglePlay}
                disabled={playbackDisabled}
                title={isPlaying ? 'Pause Simulation' : 'Play Simulation'}
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause size={16} /> : <Play size={16} />}
              </button>
              <button
                type="button"
                className={styles.iconBtn}
                onClick={resetSimulation}
                title="Reset Simulation"
                aria-label="Reset"
              >
                <RotateCcw size={15} />
              </button>
            </>
          )}
          {(mode !== 'full' || isFullscreen) && (
            <button
              type="button"
              className={styles.iconBtn}
              onClick={toggleFullscreen}
              title={isFullscreen ? 'Exit Fullscreen (Esc)' : 'Fullscreen'}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
          )}
        </div>
      </div>

      {lesson && runtimeStatus === 'running' && (
        <div className={styles.lessonPanel} dir="auto">
          <div className={styles.lessonHeading}>
            <strong>{lesson.phase}</strong>
            {lesson.progress !== undefined && lesson.total !== undefined && (
              <span className={styles.stepBadge}>{lesson.progress} / {lesson.total}</span>
            )}
          </div>
          <p>{lesson.explanation}</p>
          <dl className={styles.lessonMetrics}>
            {Object.entries(lesson.metrics).map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        </div>
      )}

      {/* Sandboxed Canvas iframe Container */}
      <div className={`${styles.canvasWrapper} ${runtimeStatus !== 'running' ? styles.stagingCanvas : ''}`} aria-hidden={runtimeStatus !== 'running'}>
        <iframe
          ref={iframeRef}
          srcDoc={sandboxSrcDoc}
          sandbox="allow-scripts"
          className={styles.canvas}
          title={payload.title}
          tabIndex={runtimeStatus === 'running' ? 0 : -1}

        />
      </div>

      {/* Playback is available even when the model exposes only sliders or no parameters. */}
      {runtimeStatus === 'running' && (
        <div className={styles.controlsBar}>
          <div className={styles.controlsHeader}>
            <Sliders size={14} className={styles.controlsIcon} />
            <span>Explore</span>
          </div>

          <div className={styles.controlsBody}>
            {/* Action Buttons (Triggers / Resets) in a dedicated cluster */}
            {actionParams.length > 0 && (
              <div className={styles.actionsCluster}>
                {actionParams.map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    className={styles.actionBtnControl}
                    onClick={() => handleActionClick(p.key)}
                    disabled={runtimeStatus !== 'running'}
                    title={`Trigger ${p.name}`}
                  >
                    <ChevronRight size={14} />
                    <span>{p.name}</span>
                  </button>
                ))}
              </div>
            )}

            {inputParams.length > 0 && (
              <div className={styles.slidersGrid}>
                {inputParams.map((p) => {
                  const controlType = p.type || 'slider';

                  // 1. Switch / Toggle Boolean
                  if (controlType === 'switch' || controlType === 'toggle') {
                    const isActive = Boolean(paramValues[p.key]);
                    return (
                      <div key={p.key} className={styles.toggleGroup}>
                        <span className={styles.toggleLabel}>{p.name}</span>
                        <button
                          type="button"
                          className={`${styles.toggleSwitch} ${isActive ? styles.toggleSwitchActive : ''}`}
                          onClick={() => handleToggleChange(p.key, !isActive)}
                          role="switch"
                          aria-checked={isActive}
                          aria-label={`Toggle ${p.name}`}
                        >
                          <span className={styles.toggleThumb} />
                        </button>
                      </div>
                    );
                  }

                  // 2. Radio / Mode Segmented Group
                  if (controlType === 'radio' || controlType === 'select') {
                    const currentVal = String(paramValues[p.key] ?? '');
                    const options = p.options || [];
                    return (
                      <div key={p.key} className={styles.radioGroup}>
                        <span className={styles.radioLabel}>{p.name}</span>
                        <div className={styles.radioOptions}>
                          {options.map((opt) => {
                            const optVal = typeof opt === 'string' ? opt : opt.value;
                            const optLabel = typeof opt === 'string' ? opt : opt.label;
                            const isSelected = currentVal.toLowerCase() === optVal.toLowerCase();
                            return (
                              <button
                                key={optVal}
                                type="button"
                                className={`${styles.radioOptionBtn} ${isSelected ? styles.radioOptionBtnActive : ''}`}
                                aria-pressed={isSelected}
                                onClick={() => handleRadioChange(p.key, optVal)}
                              >
                                {optLabel}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  }

                  // 3. Default: Range Slider
                  const rawVal = paramValues[p.key] !== undefined ? paramValues[p.key] : (p.default ?? p.min ?? 0);
                  const parsedNum = typeof rawVal === 'number' ? rawVal : parseFloat(String(rawVal));
                  const currentVal = Number.isFinite(parsedNum) ? parsedNum : (typeof p.min === 'number' ? p.min : 0);
                  const stepDecimals = p.step && p.step < 1 ? (String(p.step).split('.')[1]?.length || 1) : 0;
                  return (
                    <div key={p.key} className={styles.sliderGroup}>
                      <div className={styles.sliderLabelRow}>
                        <span className={styles.paramName}>{p.name}</span>
                        <span className={styles.paramVal}>
                          {currentVal.toFixed(stepDecimals)} {p.unit || ''}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={p.min ?? 0}
                        max={p.key === 'progress' ? (lesson?.total ?? p.max ?? 100) : (p.max ?? 100)}
                        step={p.step ?? 1}
                        value={currentVal}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          handleSliderChange(p.key, Number.isFinite(val) ? val : 0);
                        }}
                        className={styles.sliderInput}
                        aria-label={p.name}
                      />
                    </div>
                  );
                })}
              </div>
            )}


          </div>
        </div>
      )}

      {runtimeStatus === 'running' && (
        <div className={styles.tutorBar}>
          <span>
            {lesson?.complete
              ? 'Finished. Reset to explore again.'
              : hasAnimation
                ? 'Take your time. Pause or step through each change.'
                : 'Adjust controls to explore.'}
          </span>
          {tutorEnabled && <button type="button" className={styles.explainButton} onClick={explainSimulation}>
            <Volume2 size={16} /><span>Explain this step</span>
          </button>}
        </div>
      )}

      {/* Explanation Description Footer */}
      {payload.description && runtimeStatus === 'running' && (
        <div className={styles.descriptionFooter}>
          <Activity size={15} className={styles.descIcon} />
          <p>{payload.description}</p>
        </div>
      )}
    </div>
  );
};



/** Saved HTML and canvas lessons share the simulation archive and board type. */
export const SimulationRenderer: React.FC<SimulationRendererProps> = (props) => {
  let isHtml = false;
  let title = 'Interactive simulation';
  try {
    const payload = JSON.parse(props.content);
    title = payload.title || title;
    isHtml = payload.render_format === 'html' || ['html', 'react', 'jsx', 'tsx'].includes(String(payload.language || '').toLowerCase());
  } catch { /* Legacy raw canvas code continues through the canvas renderer. */ }
  const render = (mode = props.mode) => isHtml
    ? <CodeNodeRenderer content={props.content} preferPreview simulationView mode={mode} onRuntimeStatus={props.onRuntimeStatus} />
    : <CanvasSimulationRenderer {...props} mode={mode} />;
  if (props.mode === 'full') return render('full');
  return <MobileSimulationPreview title={title} inline={render()} expanded={render('full')} />;
};

export default SimulationRenderer;
