import { simulationHostRuntime } from './simulation-worker';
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
      clean = clean.replace(/^```[a-zA-Z0-9_-]*\s*/i, '').replace(/\s*```$/, '').trim();
    }

    // Strip <script>...</script> tags if wrapped in HTML
    const scriptMatch = clean.match(/<script[^>]*>([\s\S]*?)<\/script>/i);
    if (scriptMatch) {
      clean = scriptMatch[1].trim();
    }

    // If clean is inadvertently a JSON payload string
    if (clean.startsWith('{')) {
      try {
        const parsed = JSON.parse(clean);
        if (parsed && typeof parsed === 'object') {
          if (typeof parsed.code === 'string') {
            return this.cleanSimulationCode(parsed.code);
          }
          // If it is JSON metadata without code, do not pass JSON as JS code
          return '';
        }
      } catch {
        const codeMatch = clean.match(/"code"\s*:\s*"((?:\\.|[^"\\])*)"/);
        if (codeMatch) {
          try {
            return this.cleanSimulationCode(JSON.parse(`"${codeMatch[1]}"`));
          } catch {
            // ignore
          }
        }
        // If it starts with { and has no executable code keywords, do not treat as JS
        if (!clean.includes('function') && !clean.includes('ctx') && !clean.includes('draw') && !clean.includes('loop')) {
          return '';
        }
      }
    }

    return clean;
  }

  /**
   * Parses parameter controls JSON safely, returning empty array on error or if none needed
   */
  public static parseControlParams(paramsJson?: unknown): SimulationControlParam[] {
    if (!paramsJson) return [];

    try {
      let parsed: unknown = paramsJson;
      if (typeof paramsJson === 'string') {
        let raw = paramsJson.trim();
        if (!raw) return [];
        if (raw.startsWith('```')) {
          raw = raw.replace(/^```[a-zA-Z0-9_-]*\s*/i, '').replace(/\s*```$/, '').trim();
        }
        parsed = JSON.parse(raw);
      }
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const obj = parsed as Record<string, unknown>;
        if (Array.isArray(obj.parameters)) {
          parsed = obj.parameters;
        } else if (Array.isArray(obj.controls)) {
          parsed = obj.controls;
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
        const results: SimulationControlParam[] = [];
        for (const item of parsed) {
          if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
          const p = item as Record<string, unknown>;

          const options: NonNullable<SimulationControlParam['options']> = Array.isArray(p.options) ? p.options.flatMap<NonNullable<SimulationControlParam['options']>[number]>((option: unknown) => {
            if (typeof option === 'string') return [option];
            if (option && typeof option === 'object' && 'label' in option && 'value' in option && typeof option.label === 'string' && typeof option.value === 'string') return [{label: option.label, value: option.value}];
            return [];
          }) : [];
          const type = (p.type as SimulationControlParam['type']) || (p.min !== undefined && p.max !== undefined ? 'slider' : 'button');
          const isNumeric = type === 'slider' || (!p.type && (p.min !== undefined || p.max !== undefined));

          const parseNum = (val: unknown, defaultValue: number): number => {
            if (typeof val === 'number' && Number.isFinite(val)) return val;
            if (typeof val === 'string') {
              const num = parseFloat(val);
              if (Number.isFinite(num)) return num;
            }
            return defaultValue;
          };

          let defaultVal: SimulationParamValue;
          if (isNumeric) {
            defaultVal = parseNum(p.default, parseNum(p.min, 0));
          } else if (type === 'switch' || type === 'toggle') {
            defaultVal = typeof p.default === 'boolean' ? p.default : p.default === 'true' || p.default === 1;
          } else if (type === 'radio' || type === 'select') {
            const first = options[0];
            defaultVal = String(p.default ?? (typeof first === 'string' ? first : first?.value) ?? '');
          } else {
            defaultVal = typeof p.default === 'string' || typeof p.default === 'boolean' || typeof p.default === 'number' ? p.default : 0;
          }

          const name = String(p.name || p.key || 'Control');
          const key = String(p.key || p.name || 'param');

          // Simulations must be independent: all buttons must control it, never generate new things
          if (type === 'button' || type === 'action') {
            const isGenerateBtn = /\b(generate|regenerate|spawn|create[-_\s]*new|randomize[-_\s]*new|new[-_\s]*model|new[-_\s]*scenario|new[-_\s]*items|new[-_\s]*system|new[-_\s]*problem|make[-_\s]*new|fetch[-_\s]*new|sample[-_\s]*new)\b/i.test(
              `${name} ${key}`
            );
            if (isGenerateBtn) {
              continue;
            }
          }

          results.push({
            name,
            key,
            type,
            min: isNumeric ? parseNum(p.min, 0) : undefined,
            max: isNumeric ? parseNum(p.max, 100) : undefined,
            default: defaultVal,
            step: isNumeric ? parseNum(p.step, 1) : undefined,
            unit: typeof p.unit === 'string' ? p.unit : '',
            options,
          });
        }
        return results;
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
   * Detects whether a simulation requires time-based animation or playback controls (Play/Pause, Reset).
   * Static interactive visualizers (conversion graphs, coordinate plots, formula explorers) return false.
   */
  public static detectHasAnimation(
    payloadOrCode: string | { title?: string; code?: string; description?: string; simulation_type?: string },
    controlParams: SimulationControlParam[] = []
  ): boolean {
    const code = typeof payloadOrCode === 'string' ? payloadOrCode : (payloadOrCode?.code || '');
    const title = typeof payloadOrCode === 'object' ? (payloadOrCode.title || '') : '';
    const desc = typeof payloadOrCode === 'object' ? (payloadOrCode.description || '') : '';
    const simType = typeof payloadOrCode === 'object' ? (payloadOrCode.simulation_type || '') : '';

    if (!code) return false;

    // 1. Explicit update function indicates continuous animation
    if (/\b(?:function\s+update\b|(?:\bconst|\blet|\bvar)\s+update\s*=|\bupdate\s*\(|\bupdate\s*:)/.test(code)) {
      return true;
    }

    // 2. Playback configuration in activeScope or code
    if (/\bplayback\s*:\s*\{|\bplayback\.mode\b/.test(code)) {
      return true;
    }

    // 3. Animation action controls (e.g., step, next, launch, play, start, run, drop, fire)
    const hasAnimationAction = controlParams.some((p) => {
      const typeMatch = p.type === 'action' || p.type === 'button';
      const keyOrName = `${p.key} ${p.name}`.toLowerCase();
      return typeMatch || /^(?:play|start|run|pause|step|next|advance|launch|drop|fire|reset|restart)/i.test(keyOrName);
    });
    if (hasAnimationAction) {
      return true;
    }

    // 4. Timers or requestAnimationFrame
    if (/\brequestAnimationFrame\b|\bsetInterval\b|\bsetTimeout\b/.test(code)) {
      return true;
    }

    // 5. Time or dt used in actual expressions
    const usesTimeInLogic = /\b(?:Math\.\w+\([^)]*\b(?:time|dt)\b|\b(?:time|dt)\s*[\*\/+\-%<>]|[\*\/+\-%<>=]\s*(?:time|dt)\b|\btime\s*\+\+|\bdt\s*>\s*0|\bstate\.time\b|\btime\s*\*|\bdt\s*\*)/.test(code);
    if (usesTimeInLogic) {
      return true;
    }

    // 6. Static graph, plot, chart, coordinate plane, or conversion explorers do not need playback
    const isStaticGraph = /\b(?:graph|plot|chart|coordinate|conversion(?:\s+graph)?)\b/i.test(`${title} ${desc} ${simType}`);
    if (isStaticGraph) {
      return false;
    }

    return true;
  }

  /**
   * Generates the resilient, sandboxed HTML5 Canvas runtime document
   */
  public static getSandboxSrcDoc(initialCode?: string, initialParams?: Record<string, SimulationParamValue>): string {
    // Generated code is delivered through postMessage, never interpolated into HTML.
    void initialCode;
    void initialParams;
    return `<!doctype html><html><head><meta charset="utf-8">
      <meta http-equiv="Content-Security-Policy" content="default-src 'none'; worker-src blob:; script-src 'unsafe-inline' 'unsafe-eval' blob:; connect-src 'none'; style-src 'unsafe-inline';">
      <style>*{box-sizing:border-box;margin:0}html,body{width:100%;height:100%;overflow:hidden;background:#ffffff}canvas{display:block;width:100%;height:100%}</style>
      </head><body><canvas id="simCanvas"></canvas><script>${simulationHostRuntime}</script></body></html>`;
  }
}
