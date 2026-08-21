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

const SANDBOX_SRCDOC = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 100%; height: 100%; overflow: hidden; background: #09090b; }
    canvas { width: 100%; height: 100%; display: block; }
    #err-box {
      position: absolute; top: 10px; left: 10px; right: 10px;
      color: #f87171; font-family: system-ui, -apple-system, sans-serif; font-size: 12px;
      background: rgba(9, 9, 11, 0.95); padding: 8px 12px; border-radius: 6px;
      border: 1px solid rgba(248, 113, 113, 0.3); display: none; white-space: pre-wrap;
      z-index: 10; box-shadow: 0 4px 12px rgba(0,0,0,0.5);
    }
  </style>
</head>
<body>
  <canvas id="simCanvas"></canvas>
  <div id="err-box"></div>
  <script>
    (function() {
      const canvas = document.getElementById('simCanvas');
      const errBox = document.getElementById('err-box');
      const ctx = canvas.getContext('2d');
      let compiledFn = null;
      let params = {};
      let isPlaying = true;
      let time = 0;
      let animId = null;

      function setError(msg) {
        if (msg) {
          errBox.textContent = msg;
          errBox.style.display = 'block';
        } else {
          errBox.style.display = 'none';
        }
      }

      function resize() {
        const dpr = window.devicePixelRatio || 1;
        const w = window.innerWidth || canvas.clientWidth || 400;
        const h = window.innerHeight || canvas.clientHeight || 240;
        if (w > 0 && h > 0) {
          canvas.width = Math.floor(w * dpr);
          canvas.height = Math.floor(h * dpr);
        }
      }
      window.addEventListener('resize', resize);
      resize();

      function renderFrame() {
        const w = window.innerWidth || 400;
        const h = window.innerHeight || 240;
        const dpr = window.devicePixelRatio || 1;

        if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
          resize();
        }

        ctx.save();
        ctx.scale(dpr, dpr);

        // Canvas dark background
        ctx.fillStyle = '#09090b';
        ctx.fillRect(0, 0, w, h);

        // Subtle background grid lines
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
        ctx.lineWidth = 1;
        const gridSize = Math.max(20, Math.floor(w / 20));
        for (let x = 0; x < w; x += gridSize) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
        }
        for (let y = 0; y < h; y += gridSize) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        }

        // Set high-contrast default drawing styles
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.font = '13px system-ui, sans-serif';

        if (isPlaying) { time += 0.03; }

        if (compiledFn) {
          try {
            compiledFn(ctx, w, h, time, params, canvas);
            setError(null);
          } catch (err) {
            setError('Simulation Error: ' + (err?.message || String(err)));
          }
        }

        ctx.restore();

        if (isPlaying) {
          animId = requestAnimationFrame(renderFrame);
        }
      }

      function compileUserCode(codeStr) {
        if (!codeStr || !codeStr.trim()) {
          compiledFn = null;
          return;
        }

        let cleanCode = codeStr.trim();
        var bt3 = String.fromCharCode(96, 96, 96);
        if (cleanCode.indexOf(bt3) === 0) {
          cleanCode = cleanCode.replace(new RegExp('^' + bt3 + '[a-zA-Z0-9_-]*\\\\n?'), '').replace(new RegExp('\\\\n?' + bt3 + '$'), '').trim();
        }

        try {
          const wrapped = 'return function(__ctx, __width, __height, __time, __params, __canvas) {' +
            'var ctx = __ctx; var width = __width; var height = __height; var time = __time; var params = __params || {}; var canvas = __canvas;' +
            'for (var _k in params) { if (Object.prototype.hasOwnProperty.call(params, _k)) { try { window[_k] = params[_k]; } catch(e){} } }' +
            'with (params) {' +
            cleanCode + '\\n' +
            'if (typeof draw === "function") { try { draw(ctx, width, height, time, params); } catch(e){} }' +
            'else if (typeof animate === "function") { try { animate(ctx, width, height, time, params); } catch(e){} }' +
            'else if (typeof render === "function") { try { render(ctx, width, height, time, params); } catch(e){} }' +
            '}' +
            '};';

          const factory = new Function(wrapped);
          compiledFn = factory();
          setError(null);
        } catch (err) {
          compiledFn = null;
          setError('Code Syntax Error: ' + (err?.message || String(err)));
        }
      }

      window.addEventListener('message', function(ev) {
        const msg = ev.data;
        if (!msg || typeof msg !== 'object') return;

        if (msg.type === 'INIT') {
          params = msg.params || {};
          compileUserCode(msg.code || '');
          isPlaying = msg.isPlaying !== false;
          time = 0;
          if (animId) cancelAnimationFrame(animId);
          renderFrame();
        }
        else if (msg.type === 'UPDATE_PARAMS') {
          params = Object.assign({}, params, msg.params);
        }
        else if (msg.type === 'SET_PLAYING') {
          const wasPlaying = isPlaying;
          isPlaying = !!msg.isPlaying;
          if (!wasPlaying && isPlaying) {
            if (animId) cancelAnimationFrame(animId);
            renderFrame();
          }
        }
        else if (msg.type === 'RESET') {
          params = msg.params || {};
          time = 0;
          isPlaying = true;
          if (animId) cancelAnimationFrame(animId);
          renderFrame();
        }
      });

      // Handshake: notify parent that sandbox is loaded and ready
      try {
        window.parent.postMessage({ type: 'SIM_IFRAME_READY' }, '*');
      } catch(e){}

      renderFrame();
    })();
  </script>
</body>
</html>`;

export const SimulationRenderer: React.FC<SimulationRendererProps> = ({ content, mode = 'preview' }) => {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isIframeLoaded, setIsIframeLoaded] = useState(false);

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

  // IntersectionObserver to pause offscreen simulation (saves CPU/battery)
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

  // Parse parameter sliders dynamically
  const controlParams: SimulationControlParam[] = useMemo(() => {
    if (!payload.parameters_json) return [];

    try {
      let rawJson = payload.parameters_json.trim();
      if (rawJson.startsWith('\x60\x60\x60')) {
        rawJson = rawJson.replace(/^\x60\x60\x60[a-z]*\n?/, '').replace(/\n?\x60\x60\x60$/, '');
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

  // Send message to sandboxed iframe helper
  const postToIframe = useCallback((message: any) => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage(message, '*');
    }
  }, []);

  // Listen for SIM_IFRAME_READY handshake from the sandboxed iframe
  useEffect(() => {
    const handleWindowMessage = (e: MessageEvent) => {
      if (e.data && e.data.type === 'SIM_IFRAME_READY') {
        setIsIframeLoaded(true);
        postToIframe({
          type: 'INIT',
          code: payload.code || '',
          params: paramValues,
          isPlaying: isPlaying && isVisible,
        });
      }
    };
    window.addEventListener('message', handleWindowMessage);
    return () => window.removeEventListener('message', handleWindowMessage);
  }, [payload.code, paramValues, isPlaying, isVisible, postToIframe]);

  // Initialize iframe content when loaded or when code changes
  useEffect(() => {
    if (!isIframeLoaded) return;
    postToIframe({
      type: 'INIT',
      code: payload.code || '',
      params: paramValues,
      isPlaying: isPlaying && isVisible,
    });
  }, [isIframeLoaded, payload.code, postToIframe]);

  // Sync parameter slider updates to iframe
  useEffect(() => {
    if (!isIframeLoaded) return;
    postToIframe({
      type: 'UPDATE_PARAMS',
      params: paramValues,
    });
  }, [paramValues, isIframeLoaded, postToIframe]);

  // Sync play/pause and visibility state to iframe
  useEffect(() => {
    if (!isIframeLoaded) return;
    postToIframe({
      type: 'SET_PLAYING',
      isPlaying: isPlaying && isVisible,
    });
  }, [isPlaying, isVisible, isIframeLoaded, postToIframe]);

  const handleSliderChange = (key: string, val: number) => {
    setParamValues((prev) => ({ ...prev, [key]: val }));
  };

  const resetSimulation = useCallback(() => {
    const initial: Record<string, number> = {};
    controlParams.forEach((p) => {
      initial[p.key] = p.default;
    });
    setParamValues(initial);
    setIsPlaying(true);
    postToIframe({
      type: 'RESET',
      params: initial,
    });
  }, [controlParams, postToIframe]);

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

      {/* Sandboxed Canvas iframe Container */}
      <div className={styles.canvasWrapper}>
        <iframe
          ref={iframeRef}
          srcDoc={SANDBOX_SRCDOC}
          sandbox="allow-scripts"
          className={styles.canvas}
          title={payload.title}
          onLoad={() => setIsIframeLoaded(true)}
        />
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
