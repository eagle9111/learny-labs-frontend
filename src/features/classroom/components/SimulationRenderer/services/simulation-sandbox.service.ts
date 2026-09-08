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
      const parsed = JSON.parse(raw);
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

      let activeScope = null;
      let proceduralFn = null;
      let params = {};
      let isPlaying = true;
      let time = 0;
      let animId = null;
      let prevW = 0;
      let prevH = 0;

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
          params = Object.assign({}, msg.params || {});
          window.params = params;
          compileUserCode(msg.code || '');
          isPlaying = msg.isPlaying !== false;
          time = 0;
          if (animId) cancelAnimationFrame(animId);
          renderFrame();
        }
        else if (msg.type === 'UPDATE_PARAMS') {
          params = Object.assign({}, params, msg.params);
          window.params = params;
          if (!isPlaying) {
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
        else if (msg.type === 'RESET') {
          params = Object.assign({}, msg.params || {});
          window.params = params;
          time = 0;
          isPlaying = true;
          if (animId) cancelAnimationFrame(animId);
          // Re-run setup
          if (msg.code) {
            compileUserCode(msg.code);
          }
          renderFrame();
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
