'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Play, Pause, RotateCcw, Sliders, Activity, Atom, Maximize2, Minimize2 } from 'lucide-react';
import styles from './SimulationRenderer.module.css';

export interface SimulationControlParam {
  name: string;
  key: string;
  min: number;
  max: number;
  default: number;
  step?: number;
  unit?: string;
}

export interface SimulationPayload {
  title: string;
  simulation_type: 'physics' | 'math_graph' | 'algorithm' | 'chemistry' | 'waves' | 'custom_canvas' | string;
  description: string;
  code?: string;
  parameters_json?: string;
}

interface SimulationRendererProps {
  content: string;
  mode?: 'compact' | 'preview' | 'full';
}

export const SimulationRenderer: React.FC<SimulationRendererProps> = ({ content, mode = 'preview' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const timeRef = useRef<number>(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);


  const toggleFullscreen = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    if (!document.fullscreenElement) {
      if (container.requestFullscreen) {
        container.requestFullscreen().catch(() => {
          setIsFullscreen(true);
        });
      } else {
        setIsFullscreen(true);
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {
          setIsFullscreen(false);
        });
      } else {
        setIsFullscreen(false);
      }
    }
  }, []);

  // Listen to native browser fullscreenchange events and ESC key
  useEffect(() => {
    const handleFSChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
        setIsFullscreen(false);
      }
    };

    document.addEventListener('fullscreenchange', handleFSChange);
    document.addEventListener('webkitfullscreenchange', handleFSChange);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('fullscreenchange', handleFSChange);
      document.removeEventListener('webkitfullscreenchange', handleFSChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullscreen]);

  // IntersectionObserver to pause offscreen canvas animation loop (saves CPU/battery)
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsVisible(entry?.isIntersecting ?? true);
      },
      { threshold: 0.05 }
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // Parse JSON content safely
  const payload: SimulationPayload = useMemo(() => {
    try {
      const parsed = JSON.parse(content);
      if (typeof parsed === 'object' && parsed !== null) {
        return {
          title: parsed.title || 'Interactive Simulation',
          simulation_type: parsed.simulation_type || 'custom_canvas',
          description: parsed.description || '',
          code: parsed.code || '',
          parameters_json: parsed.parameters_json || '[]',
        };
      }
    } catch {
      // Raw string content
    }
    return {
      title: 'Interactive Simulation',
      simulation_type: 'custom_canvas',
      description: content || '',
      code: '',
      parameters_json: '[]',
    };
  }, [content]);

  // Parse parameter sliders dynamically - NO HARDCODED FALLBACK PRESETS
  const controlParams: SimulationControlParam[] = useMemo(() => {
    if (!payload.parameters_json) return [];

    try {
      let rawJson = payload.parameters_json.trim();
      if (rawJson.startsWith('```')) {
        rawJson = rawJson.replace(/^```[a-z]*\n?/, '').replace(/\n?```$/, '');
      }
      const parsed = JSON.parse(rawJson);
      if (Array.isArray(parsed)) {
        return parsed as SimulationControlParam[];
      }
    } catch (e) {
      console.warn('[SimulationRenderer] Failed to parse parameters_json:', e);
    }
    return [];
  }, [payload.parameters_json]);

  // Pre-compile custom canvas JS code dynamically - NO HARDCODED FALLBACK PRESETS
  const compiledCanvas = useMemo(() => {
    if (!payload.code || !payload.code.trim()) {
      return { fn: null, error: null };
    }
    try {
      let cleanCode = payload.code.trim();
      if (cleanCode.startsWith('```')) {
        cleanCode = cleanCode.replace(/^```[a-z]*\n?/, '').replace(/\n?```$/, '');
      }
      const fn = new Function('ctx', 'width', 'height', 'time', 'params', cleanCode);
      return { fn, error: null };
    } catch (err: any) {
      return { fn: null, error: err?.message || 'Invalid JavaScript code in simulation' };
    }
  }, [payload.code]);

  // Initial parameter values state
  const [paramValues, setParamValues] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    controlParams.forEach((p) => {
      initial[p.key] = p.default;
    });
    return initial;
  });

  // Re-initialize parameters if controlParams change
  useEffect(() => {
    const initial: Record<string, number> = {};
    controlParams.forEach((p) => {
      initial[p.key] = p.default;
    });
    setParamValues(initial);
  }, [controlParams]);

  const handleSliderChange = (key: string, val: number) => {
    setParamValues((prev) => ({ ...prev, [key]: val }));
  };

  const resetSimulation = useCallback(() => {
    const initial: Record<string, number> = {};
    controlParams.forEach((p) => {
      initial[p.key] = p.default;
    });
    setParamValues(initial);
    timeRef.current = 0;
    setIsPlaying(true);
  }, [controlParams]);


  // Main 60fps canvas simulation loop with ResizeObserver for 100% responsiveness
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        const dpr = window.devicePixelRatio || 1;
        if (width > 0 && height > 0) {
          canvas.width = Math.floor(width * dpr);
          canvas.height = Math.floor(height * dpr);
        }
      }
    });

    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    const render = () => {
      const clientW = canvas.parentElement?.clientWidth || canvas.clientWidth || 600;
      const clientH = canvas.parentElement?.clientHeight || canvas.clientHeight || 350;
      const dpr = window.devicePixelRatio || 1;

      if (canvas.width !== Math.floor(clientW * dpr) || canvas.height !== Math.floor(clientH * dpr)) {
        canvas.width = Math.floor(clientW * dpr);
        canvas.height = Math.floor(clientH * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      const width = clientW;
      const height = clientH;

      // Dark background
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, width, height);

      // Draw background grid lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      const gridSize = Math.max(20, Math.floor(width / 20));
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      if (isPlaying && isVisible) {
        timeRef.current += 0.03;
      }
      const time = timeRef.current;

      // Check for code compilation errors
      if (compiledCanvas.error) {
        ctx.fillStyle = '#f87171';
        ctx.font = '13px sans-serif';
        ctx.fillText('Simulation Code Error:', 20, 40);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillText(compiledCanvas.error, 20, 65);
        ctx.restore();
        return;
      }

      // Check if code was provided
      if (!compiledCanvas.fn) {
        ctx.fillStyle = '#94a3b8';
        ctx.font = '14px sans-serif';
        ctx.fillText('No custom canvas code provided for this simulation.', 20, Math.floor(height / 2));
        ctx.restore();
        return;
      }

      // Execute custom 2D canvas drawing code dynamically
      try {
        compiledCanvas.fn(ctx, width, height, time, paramValues);
      } catch (err: any) {
        ctx.fillStyle = '#f87171';
        ctx.font = '13px sans-serif';
        ctx.fillText('Simulation Runtime Error:', 20, 40);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillText(err?.message || String(err), 20, 65);
      }

      ctx.restore();
      if (isPlaying && isVisible) {
        animId = requestAnimationFrame(render);
      }
    };

    if (isPlaying && isVisible) {
      animId = requestAnimationFrame(render);
    } else {
      render();
    }

    return () => {
      if (animId) cancelAnimationFrame(animId);
      resizeObserver.disconnect();
    };
  }, [isPlaying, isVisible, compiledCanvas, paramValues]);


  const modeClass = mode === 'compact' ? styles.containerCompact : mode === 'full' ? styles.containerFull : styles.containerPreview;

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
            className={styles.iconBtn} 
            onClick={() => setIsPlaying(!isPlaying)}
            title={isPlaying ? 'Pause Simulation' : 'Play Simulation'}
          >
            {isPlaying ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <button 
            className={styles.iconBtn} 
            onClick={resetSimulation}
            title="Reset Simulation Parameters"
          >
            <RotateCcw size={16} />
          </button>
          {mode !== 'compact' && (
            <button 
              className={styles.iconBtn} 
              onClick={toggleFullscreen}
              title={isFullscreen ? 'Exit Fullscreen (Esc)' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
          )}
        </div>
      </div>

      {/* Main Canvas Canvas */}
      <div className={styles.canvasWrapper}>
        <canvas ref={canvasRef} className={styles.canvas} />
      </div>

      {/* Interactive Controls Bar */}
      {controlParams.length > 0 && (
        <div className={styles.controlsBar}>
          <div className={styles.controlsHeader}>
            <Sliders size={14} className={styles.controlsIcon} />
            <span>Interactive Controls & Parameters</span>
          </div>

          <div className={styles.slidersGrid}>
            {controlParams.map((p) => {
              const currentVal = paramValues[p.key] ?? p.default;
              return (
                <div key={p.key} className={styles.sliderGroup}>
                  <div className={styles.sliderLabelRow}>
                    <span className={styles.paramName}>{p.name}</span>
                    <span className={styles.paramVal}>
                      {currentVal.toFixed(p.step && p.step < 1 ? 1 : 0)} {p.unit || ''}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={p.min}
                    max={p.max}
                    step={p.step ?? 1}
                    value={currentVal}
                    onChange={(e) => handleSliderChange(p.key, parseFloat(e.target.value))}
                    className={styles.sliderInput}
                  />
                </div>
              );
            })}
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
