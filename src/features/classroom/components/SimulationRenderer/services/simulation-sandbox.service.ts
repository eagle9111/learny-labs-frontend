import { SimulationControlParam, SimulationParamValue } from '../types/simulation.types';

export class SimulationSandboxService {
  /**
   * Cleans code of any Markdown code fences or HTML script tags
   */
  public static cleanSimulationCode(code: string): string {
    if (!code) return '';
    let clean = code.trim();

    // Strip markdown code fences
    if (clean.startsWith('```')) {
      clean = clean.replace(/^```[a-zA-Z0-9_-]*\n?/, '').replace(/\n?```$/, '').trim();
    }

    // Strip <script>...</script> tags if wrapped in HTML
    const scriptMatch = clean.match(/<script[^>]*>([\s\S]*?)<\/script>/i);
    if (scriptMatch) {
      clean = scriptMatch[1].trim();
    }

    return clean;
  }

  /**
   * Parses parameter controls JSON safely, returning empty array on error or if none needed
   */
  public static parseControlParams(paramsJson?: string): SimulationControlParam[] {
    if (!paramsJson || !paramsJson.trim()) return [];

    try {
      let raw = paramsJson.trim();
      if (raw.startsWith('```')) {
        raw = raw.replace(/^```[a-zA-Z0-9_-]*\n?/, '').replace(/\n?```$/, '').trim();
      }
      let parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        if (Array.isArray(parsed.parameters)) {
          parsed = parsed.parameters;
        } else if (Array.isArray(parsed.controls)) {
          parsed = parsed.controls;
        } else {
          // Convert key-value object { length: { min: 10, max: 100 } } or { speed: 5 } into array
          const arr: unknown[] = [];
          for (const [k, v] of Object.entries(parsed)) {
            if (typeof v === 'object' && v !== null) {
              arr.push({ name: (v as Record<string, unknown>).name || k, key: k, ...(v as Record<string, unknown>) });
            } else if (typeof v === 'number') {
              arr.push({ name: k, key: k, type: 'slider', min: 0, max: Math.max(100, v * 2), default: v });
            } else if (typeof v === 'boolean') {
              arr.push({ name: k, key: k, type: 'switch', default: v });
            }
          }
          parsed = arr;
        }
      }

      if (Array.isArray(parsed)) {
        return parsed.map((p) => {
          const type = p.type || (p.min !== undefined && p.max !== undefined ? 'slider' : 'button');
          const isNumeric = type === 'slider' || (!p.type && (p.min !== undefined || p.max !== undefined));

          const parseNum = (val: unknown, fallback: number): number => {
            if (typeof val === 'number' && Number.isFinite(val)) return val;
            if (typeof val === 'string') {
              const num = parseFloat(val);
              if (Number.isFinite(num)) return num;
            }
            return fallback;
          };

          let defaultVal: SimulationParamValue;
          if (isNumeric) {
            defaultVal = parseNum(p.default, parseNum(p.min, 0));
          } else if (type === 'switch' || type === 'toggle') {
            defaultVal = typeof p.default === 'boolean' ? p.default : p.default === 'true' || p.default === 1;
          } else if (type === 'radio' || type === 'select') {
            defaultVal = String(p.default ?? '');
          } else {
            defaultVal = p.default ?? 0;
          }

          return {
            name: String(p.name || p.key || 'Control'),
            key: String(p.key || p.name || 'param').toLowerCase().replace(/[^a-z0-9_]/g, '_'),
            type,
            min: isNumeric ? parseNum(p.min, 0) : undefined,
            max: isNumeric ? parseNum(p.max, 100) : undefined,
            default: defaultVal,
            step: isNumeric ? parseNum(p.step, 1) : undefined,
            unit: p.unit || '',
            options: Array.isArray(p.options) ? p.options : undefined,
          };
        });
      }
    } catch (e) {
      console.warn('[SimulationSandboxService] Failed to parse control parameters:', e);
    }
    return [];
  }

  /**
   * Builds initial parameter values map from control specifications
   */
  public static buildInitialParamValues(params: SimulationControlParam[]): Record<string, SimulationParamValue> {
    const values: Record<string, SimulationParamValue> = {};
    for (const p of params) {
      if (p.default !== undefined) {
        values[p.key] = p.default;
      } else if (p.type === 'switch' || p.type === 'toggle') {
        values[p.key] = false;
      } else if (p.type === 'radio' || p.type === 'select') {
        values[p.key] = Array.isArray(p.options) && p.options.length > 0 ? (typeof p.options[0] === 'string' ? p.options[0] : p.options[0].value) : '';
      } else if (p.type === 'button' || p.type === 'action') {
        values[p.key] = 0;
      } else {
        values[p.key] = p.min ?? 0;
      }
    }
    return values;
  }

  /**
   * Generates the resilient, sandboxed HTML5 Canvas runtime document
   */
  public static getSandboxSrcDoc(): string {
    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 100%; height: 100%; overflow: hidden; background: #09090b; }
    canvas { width: 100%; height: 100%; display: block; }
    #err-box {
      position: absolute; bottom: 10px; right: 10px;
      color: #cbd5e1; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px;
      background: rgba(15, 23, 42, 0.92); padding: 6px 10px; border-radius: 6px;
      border: 1px solid rgba(239, 68, 68, 0.35); display: none; white-space: pre-wrap;
      z-index: 10; pointer-events: none; max-width: 85%;
    }
    #sim-badge {
      position: absolute; top: 10px; right: 10px;
      color: #38bdf8; font-family: system-ui, -apple-system, sans-serif; font-size: 11px; font-weight: 600;
      background: rgba(15, 23, 42, 0.88); padding: 4px 8px; border-radius: 6px;
      border: 1px solid rgba(56, 189, 248, 0.4); display: none; opacity: 0; pointer-events: none;
      z-index: 20; transition: opacity 0.25s ease; box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    }
  </style>
</head>
<body>
  <canvas id="simCanvas"></canvas>
  <div id="sim-badge">Auto Replaying...</div>
  <div id="err-box"></div>
  <script>
    (function() {
      const canvas = document.getElementById('simCanvas');
      const errBox = document.getElementById('err-box');
      const ctx = canvas.getContext('2d');

      // DOM Aliasing: ensure student or AI code using document.getElementById('canvas') never returns null
      const origGetId = document.getElementById.bind(document);
      document.getElementById = function(id) {
        if (id === 'canvas' || id === 'simCanvas') return canvas;
        return origGetId(id);
      };
      const origQuery = document.querySelector.bind(document);
      document.querySelector = function(sel) {
        if (sel === 'canvas' || sel === '#canvas' || sel === '#simCanvas') return canvas;
        return origQuery(sel);
      };

      // Expose standard canvas globals in sandbox window
      window.canvas = canvas;
      window.ctx = ctx;
      window.width = 400;
      window.height = 240;
      window.w = 400;
      window.h = 240;
      window.time = 0;
      window.params = {};
      window.state = {};

      function createSafeParams(raw) {
        const p = Object.assign({}, raw || {});
        if (p.length === undefined) {
          Object.defineProperty(p, 'length', {
            value: Object.keys(p).length,
            writable: true,
            enumerable: false,
            configurable: true
          });
        }
        return p;
      }

      let activeScope = null;
      let proceduralFn = null;
      let params = createSafeParams({});
      let isPlaying = true;
      let time = 0;
      let animId = null;
      let prevW = 0;
      let prevH = 0;
      let rawUserCode = '';
      let autoReload = true;
      let reloadTimeout = null;
      let autoReloadBadgeTimer = null;
      let stagnantCount = 0;
      let hasAnimated = false;
      let lastPixelSample = null;
      let textFinishedDetected = false;

      function showAutoReloadBadge() {
        const badge = document.getElementById('sim-badge');
        if (!badge) return;
        badge.style.display = 'block';
        badge.style.opacity = '1';
        if (autoReloadBadgeTimer) clearTimeout(autoReloadBadgeTimer);
        autoReloadBadgeTimer = setTimeout(function() {
          badge.style.opacity = '0';
          setTimeout(function() { badge.style.display = 'none'; }, 250);
        }, 900);
      }

      function restartSimulation(keepParams) {
        if (reloadTimeout) {
          clearTimeout(reloadTimeout);
          reloadTimeout = null;
        }
        time = 0;
        window.time = 0;
        stagnantCount = 0;
        hasAnimated = false;
        lastPixelSample = null;
        textFinishedDetected = false;
        if (!keepParams) {
          params = createSafeParams({});
          window.params = params;
        }
        if (rawUserCode) {
          compileUserCode(rawUserCode);
        }
        isPlaying = true;
        showAutoReloadBadge();
        try {
          window.parent.postMessage({ type: 'SIM_RELOADED' }, '*');
        } catch(e) {}
        if (animId) cancelAnimationFrame(animId);
        renderFrame();
      }

      window.restart = function() { restartSimulation(true); };
      window.reset = function() { restartSimulation(true); };
      window.reload = function() { restartSimulation(true); };

      // High-contrast auto-elevation: ensure text on dark canvas (#09090b) is never dark/invisible
      const origFillText = ctx.fillText.bind(ctx);
      ctx.fillText = function(text, x, y, maxWidth) {
        const fs = String(ctx.fillStyle).toLowerCase().trim();
        if (
          fs === '#000' || fs === '#000000' || fs === 'black' ||
          fs === '#111' || fs === '#111111' ||
          fs === '#222' || fs === '#222222' ||
          fs === '#333' || fs === '#333333' ||
          fs === '#444' || fs === '#444444' ||
          fs === 'rgb(0,0,0)' || fs === 'rgb(0, 0, 0)'
        ) {
          ctx.fillStyle = '#f8fafc';
        }
        if (time > 0.8) {
          const txtStr = String(text || '');
          if (
            /fuel:\s*0(\.0+)?\b/i.test(txtStr) ||
            /fuel\s*(depleted|empty|exhausted|out)/i.test(txtStr) ||
            /simulation\s*(complete|finished|ended)/i.test(txtStr) ||
            /mission\s*(complete|ended|failed|accomplished)/i.test(txtStr) ||
            /\b(landed|crashed|game\s*over|finished|touchdown|target\s*reached)\b/i.test(txtStr)
          ) {
            textFinishedDetected = true;
          }
        }
        if (maxWidth !== undefined) {
          origFillText(text, x, y, maxWidth);
        } else {
          origFillText(text, x, y);
        }
      };

      const origStrokeText = ctx.strokeText.bind(ctx);
      ctx.strokeText = function(text, x, y, maxWidth) {
        const ss = String(ctx.strokeStyle).toLowerCase().trim();
        if (
          ss === '#000' || ss === '#000000' || ss === 'black' ||
          ss === '#111' || ss === '#111111' ||
          ss === '#222' || ss === '#222222' ||
          ss === '#333' || ss === '#333333' ||
          ss === '#444' || ss === '#444444' ||
          ss === 'rgb(0,0,0)' || ss === 'rgb(0, 0, 0)'
        ) {
          ctx.strokeStyle = '#f8fafc';
        }
        if (maxWidth !== undefined) {
          origStrokeText(text, x, y, maxWidth);
        } else {
          origStrokeText(text, x, y);
        }
      };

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
          window.width = w;
          window.height = h;
          window.w = w;
          window.h = h;

          if (activeScope && typeof activeScope.onResize === 'function' && (prevW !== w || prevH !== h)) {
            try {
              activeScope.onResize(w, h, prevW, prevH);
            } catch (err) {
              console.warn('onResize notice:', err);
            }
          }
          prevW = w;
          prevH = h;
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

        // Dark visual canvas background
        ctx.fillStyle = '#09090b';
        ctx.fillRect(0, 0, w, h);

        // Subtle background grid
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
        ctx.lineWidth = 1;
        const gridSize = Math.max(20, Math.floor(w / 20));
        for (let x = 0; x < w; x += gridSize) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
        }
        for (let y = 0; y < h; y += gridSize) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        }

        // Default high-contrast styles
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.font = '13px system-ui, -apple-system, sans-serif';

        if (isPlaying) { time += 0.03; window.time = time; }

        try {
          if (activeScope && typeof activeScope.draw === 'function') {
            activeScope.draw(ctx, w, h, time, params);
            setError(null);
          } else if (proceduralFn) {
            proceduralFn(ctx, w, h, time, params, canvas, window.state);
            setError(null);
          }
        } catch (err) {
          setError('Sim Notice: ' + (err?.message || String(err)));
        }

        // Auto-Reload end-of-run / stagnation detection for one-time simulations
        if (autoReload && isPlaying && time > 1.2 && !reloadTimeout) {
          const isOneShotSimulation = /(rocket|launch|fuel|thrust|projectile|cannon|flight|takeoff|liftoff|countdown|shoot|ballistic)/i.test(rawUserCode || '');
          const isExplicitlyDone = !!(
            (activeScope && (activeScope.finished || activeScope.done || activeScope.isComplete || (activeScope.fuel !== undefined && activeScope.fuel <= 0))) ||
            window.finished || window.done || window.isComplete || (window.fuel !== undefined && window.fuel <= 0) ||
            (window.state && (window.state.finished || window.state.done || window.state.isComplete || (window.state.fuel !== undefined && window.state.fuel <= 0))) ||
            textFinishedDetected
          );

          if (isExplicitlyDone) {
            reloadTimeout = setTimeout(function() {
              restartSimulation(true);
            }, 1200);
          } else if (isOneShotSimulation && time >= 6.5) {
            // For launch / projectile / finite event simulations, auto-loop cycle if finished or past flight time
            reloadTimeout = setTimeout(function() {
              restartSimulation(true);
            }, 1000);
          } else if (Math.floor(time * 30) % 15 === 0) {
            // Sample canvas pixels across 9 grid locations to detect when motion has ceased
            try {
              let sample = 0;
              const sampleXs = [0.2, 0.5, 0.8];
              const sampleYs = [0.2, 0.5, 0.8];
              for (let i = 0; i < sampleXs.length; i++) {
                for (let j = 0; j < sampleYs.length; j++) {
                  const px = ctx.getImageData(Math.floor(w * sampleXs[i]), Math.floor(h * sampleYs[j]), 1, 1).data;
                  sample = (sample * 31 + px[0] + px[1] + px[2]) | 0;
                }
              }

              if (lastPixelSample !== null) {
                if (sample !== lastPixelSample) {
                  hasAnimated = true;
                  stagnantCount = 0;
                } else if (hasAnimated && time > 2.0) {
                  stagnantCount += 15;
                  // If screen has stayed identical for 30 frames (~1.0s) after animating
                  if (stagnantCount >= 30) {
                    reloadTimeout = setTimeout(function() {
                      restartSimulation(true);
                    }, 1000);
                  }
                }
              }
              lastPixelSample = sample;
            } catch(e) {}
          }
        }

        ctx.restore();

        if (isPlaying) {
          animId = requestAnimationFrame(renderFrame);
        }
      }

      function compileUserCode(codeStr) {
        if (!codeStr || !codeStr.trim()) {
          activeScope = null;
          proceduralFn = null;
          return;
        }

        let cleanCode = codeStr.trim();
        // Strip markdown backticks
        if (cleanCode.startsWith('\`\`\`')) {
          cleanCode = cleanCode.replace(/^\`\`\`[a-zA-Z0-9_-]*\\n?/, '').replace(/\\n?\`\`\`$/, '').trim();
        }
        // Strip script tags
        cleanCode = cleanCode.replace(/<script[^>]*>/gi, '').replace(/<\\/script>/gi, '').trim();

        try {
          // Setup closure executes ONCE so local variables (e.g. let x = 0, particles = []) persist across frames!
          const setupWrapper = 
            'return function(__ctx, __canvas, __params, __width, __height) {' +
            'var ctx = __ctx; var canvas = __canvas; var params = __params || {}; var width = __width; var height = __height; var w = __width; var h = __height; var state = {};' +
            'window.params = params; window.width = width; window.height = height; window.w = width; window.h = height;' +
            cleanCode + '\\n' +
            'return {' +
            '  draw: (typeof draw === "function") ? draw : (typeof render === "function") ? render : (typeof animate === "function") ? animate : null,' +
            '  onAction: (typeof onAction === "function") ? onAction : null,' +
            '  onResize: (typeof onResize === "function") ? onResize : null,' +
            '  state: state' +
            '};' +
            '};';

          const setupFactory = new Function(setupWrapper);
          const setupFn = setupFactory();
          const curW = window.innerWidth || canvas.clientWidth || 400;
          const curH = window.innerHeight || canvas.clientHeight || 240;
          activeScope = setupFn(ctx, canvas, params, curW, curH);

          // If no draw/render function was exported, fallback to procedural frame drawing
          if (!activeScope || typeof activeScope.draw !== 'function') {
            const procWrapper =
              'return function(__ctx, __width, __height, __time, __params, __canvas, __state) {' +
              'var ctx = __ctx; var width = __width; var height = __height; var w = __width; var h = __height; var time = __time; var params = __params || {}; var canvas = __canvas; var state = __state || {};' +
              cleanCode + '\\n' +
              '};';
            proceduralFn = (new Function(procWrapper))();
          } else {
            proceduralFn = null;
          }

          setError(null);
        } catch (err) {
          activeScope = null;
          proceduralFn = null;
          setError('Syntax Notice: ' + (err?.message || String(err)));
        }
      }

      window.addEventListener('message', function(ev) {
        const msg = ev.data;
        if (!msg || typeof msg !== 'object') return;

        if (msg.type === 'INIT') {
          params = createSafeParams(msg.params || {});
          window.params = params;
          rawUserCode = msg.code || '';
          if (msg.autoReload !== undefined) autoReload = !!msg.autoReload;
          compileUserCode(rawUserCode);
          isPlaying = msg.isPlaying !== false;
          time = 0;
          if (animId) cancelAnimationFrame(animId);
          renderFrame();
        }
        else if (msg.type === 'UPDATE_PARAMS') {
          params = createSafeParams(Object.assign({}, params, msg.params));
          window.params = params;
          const isOneShotSim = /(rocket|launch|fuel|thrust|projectile|cannon|flight|takeoff|liftoff|countdown|shoot|ballistic)/i.test(rawUserCode || '');
          if (textFinishedDetected || (isOneShotSim && time > 1.5)) {
            restartSimulation(true);
          } else if (!isPlaying) {
            renderFrame();
          }
        }
        else if (msg.type === 'ACTION') {
          // Trigger action callback if defined by student/AI script
          if (activeScope && typeof activeScope.onAction === 'function') {
            try {
              activeScope.onAction(msg.action, params);
            } catch(e) {
              setError('Action Notice: ' + (e?.message || String(e)));
            }
          }
          // Set triggered flag in params
          params[msg.action + '_triggered'] = true;
          params[msg.action + '_count'] = (params[msg.action + '_count'] || 0) + 1;
          window.params = params;
          if (!isPlaying) {
            renderFrame();
          }
        }
        else if (msg.type === 'SET_PLAYING') {
          const wasPlaying = isPlaying;
          isPlaying = !!msg.isPlaying;
          if (!wasPlaying && isPlaying) {
            if (animId) cancelAnimationFrame(animId);
            renderFrame();
          }
        }
        else if (msg.type === 'RELOAD') {
          params = createSafeParams(Object.assign({}, params, msg.params || {}));
          window.params = params;
          if (msg.code) rawUserCode = msg.code;
          restartSimulation(true);
        }
        else if (msg.type === 'SET_AUTO_RELOAD') {
          autoReload = !!msg.autoReload;
          if (!autoReload && reloadTimeout) {
            clearTimeout(reloadTimeout);
            reloadTimeout = null;
          }
        }
        else if (msg.type === 'RESET') {
          params = createSafeParams(msg.params || {});
          window.params = params;
          if (msg.code) rawUserCode = msg.code;
          restartSimulation(true);
        }
      });

      // Notify parent that sandbox is ready
      try {
        window.parent.postMessage({ type: 'SIM_IFRAME_READY' }, '*');
      } catch(e){}

      renderFrame();
    })();
  </script>
</body>
</html>`;
  }
}
