'use client';

import { Play, Pause, RotateCw, RefreshCw, Sliders, Activity, Atom, Maximize2, Minimize2, Zap } from 'lucide-react';
import {
  SimulationRendererProps,
  SimulationControlParam,
} from './types/simulation.types';
export type { SimulationRendererProps, SimulationControlParam };
import { useSimulationRenderer } from './hooks/useSimulationRenderer';
import styles from './SimulationRenderer.module.css';

export const SimulationRenderer: React.FC<SimulationRendererProps> = ({ content, mode = 'preview' }) => {
  const {
    iframeRef,
    containerRef,
    payload,
    controlParams,
    actionParams,
    inputParams,
    paramValues,
    isPlaying,
    isFullscreen,
    isAutoReload,
    sandboxSrcDoc,
    handleSliderChange,
    handleToggleChange,
    handleRadioChange,
    handleActionClick,
    reloadSimulation,
    toggleAutoReload,
    togglePlay,
    toggleFullscreen,
    setIsIframeLoaded,
  } = useSimulationRenderer(content);

  const modeClass =
    mode === 'compact'
      ? styles.containerCompact
      : mode === 'full'
      ? styles.containerFull
      : styles.containerPreview;

  return (
    <div
      ref={containerRef}
      className={`${styles.container} ${modeClass} ${isFullscreen ? styles.containerFullscreen : ''}`}
    >
      {/* Header Bar */}
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <Atom size={18} className={styles.titleIcon} />
          <h3 className={styles.title}>{payload.title}</h3>
          <span className={styles.typeBadge}>{payload.simulation_type.toUpperCase()}</span>
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={togglePlay}
            title={isPlaying ? 'Pause Simulation' : 'Play Simulation'}
            aria-label={isPlaying ? 'Pause Simulation' : 'Play Simulation'}
          >
            {isPlaying ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={reloadSimulation}
            title="Replay Simulation (from beginning)"
            aria-label="Replay Simulation"
          >
            <RotateCw size={15} />
          </button>
          <button
            type="button"
            className={`${styles.iconBtn} ${isAutoReload ? styles.activeIconBtn : ''}`}
            onClick={toggleAutoReload}
            title={isAutoReload ? 'Auto-Reload: ON (automatically loops finished runs)' : 'Auto-Reload: OFF'}
            aria-label="Toggle Auto-Reload"
          >
            <RefreshCw size={14} className={isAutoReload ? styles.autoReloadIconActive : ''} />
          </button>
          {mode !== 'compact' && (
            <button
              type="button"
              className={styles.iconBtn}
              onClick={toggleFullscreen}
              title={isFullscreen ? 'Exit Fullscreen (Esc)' : 'Fullscreen'}
              aria-label="Fullscreen"
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
          )}
        </div>
      </div>

      {/* Sandboxed Canvas iframe Container */}
      <div className={styles.canvasWrapper}>
        <iframe
          ref={iframeRef}
          srcDoc={sandboxSrcDoc}
          sandbox="allow-scripts"
          className={styles.canvas}
          title={payload.title}
          onLoad={() => setIsIframeLoaded(true)}
        />
      </div>

      {/* Dynamic Interactive Controls Bar (Only rendered if controls are needed; pure visual simulations show no empty bar) */}
      {controlParams.length > 0 && (
        <div className={styles.controlsBar}>
          <div className={styles.controlsHeader}>
            <Sliders size={14} className={styles.controlsIcon} />
            <span>Interactive Controls & Parameters</span>
          </div>

          <div className={styles.controlsBody}>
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
                        max={p.max ?? 100}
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

            {/* Action Buttons (Triggers / Resets) in a dedicated cluster */}
            {actionParams.length > 0 && (
              <div className={styles.actionsCluster}>
                {actionParams.map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    className={styles.actionBtnControl}
                    onClick={() => handleActionClick(p.key)}
                    title={`Trigger ${p.name}`}
                  >
                    <Zap size={13} className={styles.actionBtnIcon} />
                    <span>{p.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Explanation Description Footer */}
      {payload.description && (
        <div className={styles.descriptionFooter}>
          <Activity size={15} className={styles.descIcon} />
          <p>{payload.description}</p>
        </div>
      )}
    </div>
  );
};

export default SimulationRenderer;
