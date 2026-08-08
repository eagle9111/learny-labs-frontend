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
      if (typeof parsed === 'object' && parsed !== null && parsed.title) {
        return parsed as SimulationPayload;
      }
    } catch {
      // Fallback if raw text
    }
    return {
      title: 'Interactive Physics Simulation',
      simulation_type: 'physics',
      description: 'Adjust controls to observe the real-time physical simulation in action.',
    };
  }, [content]);

  // Parse parameter sliders
  const controlParams: SimulationControlParam[] = useMemo(() => {
    if (!payload.parameters_json) {
      // Default parameters based on simulation type
      if (payload.simulation_type === 'waves') {
        return [
          { name: 'Amplitude 1', key: 'amp1', min: 10, max: 60, default: 35, step: 1, unit: 'px' },
          { name: 'Frequency 1', key: 'freq1', min: 0.5, max: 5, default: 2, step: 0.1, unit: 'Hz' },
          { name: 'Amplitude 2', key: 'amp2', min: 10, max: 60, default: 25, step: 1, unit: 'px' },
          { name: 'Frequency 2', key: 'freq2', min: 0.5, max: 5, default: 1.5, step: 0.1, unit: 'Hz' },
        ];
      }
      if (payload.simulation_type === 'math_graph') {
        return [
          { name: 'Amplitude (A)', key: 'amplitude', min: 0.5, max: 4, default: 2, step: 0.1 },
          { name: 'Frequency (B)', key: 'frequency', min: 0.2, max: 5, default: 1, step: 0.1 },
          { name: 'Phase Shift (C)', key: 'phase', min: -3.14, max: 3.14, default: 0, step: 0.1, unit: 'rad' },
        ];
      }
      if (payload.simulation_type === 'algorithm') {
        return [
          { name: 'Array Size', key: 'arraySize', min: 10, max: 50, default: 25, step: 1 },
          { name: 'Speed', key: 'speed', min: 1, max: 10, default: 5, step: 1 },
        ];
      }
      // Physics default
      return [
        { name: 'Gravity', key: 'gravity', min: 0, max: 25, default: 9.8, step: 0.1, unit: 'm/s²' },
        { name: 'Initial Velocity', key: 'velocity', min: 10, max: 90, default: 50, step: 1, unit: 'm/s' },
        { name: 'Launch Angle', key: 'angle', min: 5, max: 85, default: 45, step: 1, unit: '°' },
      ];
    }

    try {
      const parsed = JSON.parse(payload.parameters_json);
      if (Array.isArray(parsed)) {
        return parsed as SimulationControlParam[];
      }
    } catch {
      console.warn('[SimulationRenderer] Failed to parse parameters_json');
    }
    return [];
  }, [payload]);

  // Initial parameter values state
  const [paramValues, setParamValues] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    controlParams.forEach((p) => {
      initial[p.key] = p.default;
    });
    return initial;
  });

  // Re-initialize parameters if payload changes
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

    // ResizeObserver to handle fluid container resizing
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

      // Dark glassmorphic background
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

      // Helper to dynamically extract slider values even if AI provides custom parameter keys
      const getParam = (keys: string[], defaultVal: number): number => {
        for (const key of keys) {
          if (paramValues[key] !== undefined && paramValues[key] !== null) {
            return Number(paramValues[key]);
          }
          const targetKey = key.toLowerCase().replace(/[^a-z0-9]/g, '');
          for (const [pKey, val] of Object.entries(paramValues)) {
            if (pKey.toLowerCase().replace(/[^a-z0-9]/g, '') === targetKey) {
              return Number(val);
            }
          }
        }
        return defaultVal;
      };

      // 1. Executable Custom Canvas Code
      if (payload.code && payload.code.trim().length > 10) {
        try {
          const runCustomCanvas = new Function('ctx', 'width', 'height', 'time', 'params', payload.code);
          runCustomCanvas(ctx, width, height, time, paramValues);
          ctx.restore();
          if (isPlaying && isVisible) {
            animId = requestAnimationFrame(render);
          }
          return;
        } catch (err) {
          console.warn('[SimulationRenderer] Custom canvas code error:', err);
        }
      }

      const simType = payload.simulation_type.toLowerCase();
      const hasCurvature = paramValues['curvature'] !== undefined || paramValues['Coordinate Curvature'] !== undefined || paramValues['coord_curvature'] !== undefined;
      const hasPathPos = paramValues['pathPosition'] !== undefined || paramValues['Path Position'] !== undefined || paramValues['position'] !== undefined;

      if (simType.includes('transport') || simType.includes('manifold') || simType.includes('chart') || hasCurvature || hasPathPos) {
        // Differential Geometry: Parallel Transport & Coordinate Charts
        const curvature = getParam(['curvature', 'coord_curvature', 'coordinate_curvature', 'k'], 0.5);
        const pathPos = getParam(['position', 'path_position', 'pathposition', 'pos', 't'], 50);

        const centerY = height / 2;
        const normPathPos = Math.max(0, Math.min(100, pathPos)) / 100;

        // Draw curved coordinate grid lines that warp according to curvature slider
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
        ctx.lineWidth = 1;
        const gridSpacing = 35;

        for (let x = -gridSpacing; x < width + gridSpacing; x += gridSpacing) {
          ctx.beginPath();
          for (let y = 0; y <= height; y += 8) {
            const bend = Math.sin((y / height) * Math.PI) * (curvature * 45);
            if (y === 0) ctx.moveTo(x + bend, y);
            else ctx.lineTo(x + bend, y);
          }
          ctx.stroke();
        }

        // Draw Curved Path
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.5)';
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = 2;

        const pathStartX = 40;
        const pathEndX = width - 40;
        const pathW = pathEndX - pathStartX;

        for (let px = 0; px <= pathW; px += 4) {
          const tFactor = px / pathW;
          const curveY = centerY - Math.sin(tFactor * Math.PI) * (60 + curvature * 50);
          if (px === 0) ctx.moveTo(pathStartX + px, curveY);
          else ctx.lineTo(pathStartX + px, curveY);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // Calculate Position along Path based on pathPos slider and animated time
        const animatedT = isPlaying ? ((normPathPos + time * 0.08) % 1) : normPathPos;
        const ballX = pathStartX + animatedT * pathW;
        const ballY = centerY - Math.sin(animatedT * Math.PI) * (60 + curvature * 50);

        // Tangent vector direction along manifold
        const dx = 1;
        const dy = -Math.cos(animatedT * Math.PI) * Math.PI * (60 + curvature * 50) / pathW;
        const vLen = Math.sqrt(dx * dx + dy * dy) || 1;
        const arrowLen = 35;
        const vecX = ballX + (dx / vLen) * arrowLen;
        const vecY = ballY + (dy / vLen) * arrowLen;

        // Draw Ball & Tangent Vector
        ctx.beginPath();
        ctx.arc(ballX, ballY, 7, 0, Math.PI * 2);
        ctx.fillStyle = '#ef4444';
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 12;
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.beginPath();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.moveTo(ballX, ballY);
        ctx.lineTo(vecX, vecY);
        ctx.stroke();

      } else if (simType.includes('wave')) {
        // Wave superposition animation
        const amp1 = (getParam(['amp1', 'amplitude1', 'a1'], 35)) * (height / 350);
        const freq1 = getParam(['freq1', 'frequency1', 'f1'], 2);
        const amp2 = (getParam(['amp2', 'amplitude2', 'a2'], 25)) * (height / 350);
        const freq2 = getParam(['freq2', 'frequency2', 'f2'], 1.5);

        const centerY = height / 2;

        ctx.beginPath();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;

        for (let x = 0; x < width; x += 2) {
          const y1 = amp1 * Math.sin((x * (0.02 * (600 / Math.max(width, 1))) * freq1) - time * 3);
          const y2 = amp2 * Math.sin((x * (0.02 * (600 / Math.max(width, 1))) * freq2) - time * 2);
          const yTotal = centerY + y1 + y2;

          if (x === 0) ctx.moveTo(x, yTotal);
          else ctx.lineTo(x, yTotal);
        }
        ctx.stroke();

        // Wave crest glow highlight
        ctx.fillStyle = 'rgba(56, 189, 248, 0.15)';
        ctx.lineTo(width, height);
        ctx.lineTo(0, height);
        ctx.closePath();
        ctx.fill();

      } else if (simType.includes('math') || simType.includes('graph')) {
        // Math Function Plotter
        const A = getParam(['amplitude', 'amp', 'a'], 2);
        const B = getParam(['frequency', 'freq', 'b'], 1);
        const C = getParam(['phase', 'shift', 'c'], 0);

        const originX = width / 2;
        const originY = height / 2;

        // Draw Axes
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, originY);
        ctx.lineTo(width, originY);
        ctx.moveTo(originX, 0);
        ctx.lineTo(originX, height);
        ctx.stroke();

        // Plot f(x) = A * sin(B * x + C + time)
        ctx.beginPath();
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 3;

        const scaleX = width / 12;
        const scaleY = height / 8;

        for (let px = 0; px < width; px += 2) {
          const xVal = (px - originX) / scaleX;
          const yVal = A * Math.sin(B * xVal + C + time);
          const py = originY - yVal * scaleY;

          if (px === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

      } else if (simType.includes('algorithm') || simType.includes('sorting')) {
        // Sorting Algorithm Visualizer
        const arraySize = Math.max(5, Math.floor(getParam(['arraysize', 'size', 'n'], 25)));
        const padding = Math.min(20, width * 0.05);
        const availableW = width - padding * 2;
        const barWidth = Math.max(2, availableW / arraySize);
        const startX = padding;

        for (let i = 0; i < arraySize; i++) {
          const seed = (i * 17 + Math.floor(time * 2)) % arraySize;
          const valHeight = ((seed + 1) / arraySize) * Math.max(40, height - 60);
          const x = startX + i * barWidth;
          const y = height - 20 - valHeight;

          const isHighlighted = (i === Math.floor(time * 5) % arraySize);

          ctx.fillStyle = isHighlighted ? '#f59e0b' : '#6366f1';
          ctx.fillRect(x, y, Math.max(1, barWidth - 2), valHeight);
        }

      } else {
        // Default Physics: Projectile / Motion
        const g = getParam(['gravity', 'g'], 9.8);
        const v0 = getParam(['velocity', 'v0', 'v', 'speed'], 50);
        const angleDeg = getParam(['angle', 'theta', 'deg'], 45);
        const angleRad = (angleDeg * Math.PI) / 180;

        const vx = v0 * Math.cos(angleRad);
        const vy0 = v0 * Math.sin(angleRad);

        const groundY = height - 25;
        const startX = Math.min(40, width * 0.1);

        // Draw Ground
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, groundY);
        ctx.lineTo(width, groundY);
        ctx.stroke();

        // Dynamic coordinate scale factor based on container dimensions
        const totalFlightTime = (2 * vy0) / (g || 0.1);
        const currentT = (time % (totalFlightTime + 1));
        const maxX = vx * totalFlightTime || 1;
        const maxY = (vy0 * vy0) / (2 * (g || 0.1)) || 1;
        const scaleX = Math.min(4, (width - startX - 30) / maxX);
        const scaleY = Math.min(4, (groundY - 30) / maxY);

        ctx.beginPath();
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.4)';
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = 2;

        for (let tStep = 0; tStep <= totalFlightTime; tStep += 0.1) {
          const px = startX + vx * tStep * scaleX;
          const py = groundY - (vy0 * tStep - 0.5 * g * tStep * tStep) * scaleY;
          if (tStep === 0) ctx.moveTo(startX + px, py);
          else ctx.lineTo(startX + px, py);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // Animated Ball Position
        const ballX = startX + vx * currentT * scaleX;
        const ballY = Math.min(groundY - 6, groundY - (vy0 * currentT - 0.5 * g * currentT * currentT) * scaleY);

        // Draw projectile ball with glow
        ctx.beginPath();
        ctx.arc(ballX, ballY, 7, 0, Math.PI * 2);
        ctx.fillStyle = '#ef4444';
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Velocity vector arrow
        const vyCurrent = vy0 - g * currentT;
        ctx.beginPath();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.moveTo(ballX, ballY);
        ctx.lineTo(ballX + vx * 0.3 * scaleX, ballY - vyCurrent * 0.3 * scaleY);
        ctx.stroke();
      }

      ctx.restore();
      if (isPlaying && isVisible) {
        animId = requestAnimationFrame(render);
      }
    };

    if (isPlaying && isVisible) {
      animId = requestAnimationFrame(render);
    } else {
      render(); // Render single static frame
    }

    return () => {
      if (animId) cancelAnimationFrame(animId);
      resizeObserver.disconnect();
    };
  }, [isPlaying, isVisible, payload.simulation_type, paramValues]);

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
