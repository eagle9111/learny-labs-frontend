import { describe, it, expect } from 'vitest';
import { SimulationSandboxService } from '../../components/SimulationRenderer/services/simulation-sandbox.service';
import { CodeSandboxService } from '../../components/CodeNodeRenderer/services/code-sandbox.service';

describe('Simulation and Code Node Dynamic Architecture', () => {
  describe('SimulationSandboxService', () => {
    it('preserves labelled options and selects the first value when no default is provided', () => {
      const controls = SimulationSandboxService.parseControlParams(JSON.stringify([{name: 'Mode', key: 'mode', type: 'radio', options: [{label: 'First mode', value: 'first'}, 'second']} ]));
      expect(controls[0].options).toEqual([{label: 'First mode', value: 'first'}, 'second']);
      expect(SimulationSandboxService.buildInitialParamValues(controls)).toEqual({mode: 'first'});
    });
    it('cleans code wrapped in markdown fences and script tags', () => {
      const dirtyCode = '```javascript\n<script>\nctx.arc(10, 10, 5, 0, Math.PI * 2);\n</script>\n```';
      const clean = SimulationSandboxService.cleanSimulationCode(dirtyCode);
      expect(clean).not.toContain('```');
      expect(clean).not.toContain('<script>');
      expect(clean).not.toContain('</script>');
      expect(clean).toContain('ctx.arc(10, 10, 5, 0, Math.PI * 2);');
    });

    it('parses dynamic controls: buttons, switches, radios, and sliders', () => {
      const paramsJson = JSON.stringify([
        { name: 'Drop Ball', key: 'drop', type: 'button' },
        { name: 'Gravity', key: 'gravity', type: 'switch', default: true },
        { name: 'Mode', key: 'mode', type: 'radio', options: ['fast', 'slow'], default: 'fast' },
        { name: 'Radius', key: 'r', type: 'slider', min: 5, max: 50, default: 20, step: 1, unit: 'px' }
      ]);

      const parsed = SimulationSandboxService.parseControlParams(paramsJson);
      expect(parsed).toHaveLength(4);
      expect(parsed[0].type).toBe('button');
      expect(parsed[1].type).toBe('switch');
      expect(parsed[2].type).toBe('radio');
      expect(parsed[3].type).toBe('slider');

      const initialValues = SimulationSandboxService.buildInitialParamValues(parsed);
      expect(initialValues['drop']).toBe(0);
      expect(initialValues['gravity']).toBe(true);
      expect(initialValues['mode']).toBe('fast');
      expect(initialValues['r']).toBe(20);
    });

    it('gracefully handles visual-only simulations with empty or omitted parameters', () => {
      expect(SimulationSandboxService.parseControlParams('[]')).toEqual([]);
      expect(SimulationSandboxService.parseControlParams('')).toEqual([]);
      expect(SimulationSandboxService.parseControlParams(undefined)).toEqual([]);

      const initial = SimulationSandboxService.buildInitialParamValues([]);
      expect(Object.keys(initial)).toHaveLength(0);
    });

    it('filters out generate-new-things buttons and keeps simulation control buttons', () => {
      const controlsJson = JSON.stringify([
        { name: 'Reset Model', key: 'reset', type: 'button' },
        { name: 'Launch Wave', key: 'launch', type: 'button' },
        { name: 'Generate New Problem', key: 'generate_new', type: 'button' },
        { name: 'Spawn Items', key: 'spawn', type: 'button' },
        { name: 'Randomize Scenario', key: 'randomize_new', type: 'button' },
        { name: 'Frequency', key: 'freq', type: 'slider', min: 1, max: 10, default: 2 }
      ]);
      const parsed = SimulationSandboxService.parseControlParams(controlsJson);
      expect(parsed).toHaveLength(3);
      expect(parsed.map((p) => p.key)).toEqual(['reset', 'launch', 'freq']);
    });

    it('safely parses string-encoded numbers in slider parameters preventing toFixed crashes', () => {
      const stringParams = JSON.stringify([
        { name: 'Gravity', key: 'g', type: 'slider', min: '0', max: '20', default: '9.8', step: '0.1' },
        { name: 'Active', key: 'active', type: 'switch', default: 'true' }
      ]);

      const parsed = SimulationSandboxService.parseControlParams(stringParams);
      expect(parsed[0].min).toBe(0);
      expect(parsed[0].max).toBe(20);
      expect(parsed[0].default).toBe(9.8);
      expect(parsed[0].step).toBe(0.1);
      expect(parsed[1].default).toBe(true);

      const initial = SimulationSandboxService.buildInitialParamValues(parsed);
      expect(initial['g']).toBe(9.8);
      expect(typeof initial['g']).toBe('number');
      expect((initial['g'] as number).toFixed(1)).toBe('9.8');
    });

    it('generates resilient sandboxSrcDoc with DOM aliasing, loop/draw support, and persistent setup closure', () => {
      const srcDoc = SimulationSandboxService.getSandboxSrcDoc();
      expect(srcDoc).toContain('simCanvas');
      expect(srcDoc).toContain("id === 'canvas'");
      expect(srcDoc).toContain('activeScope.draw');
      expect(srcDoc).toContain('drawExport');
      expect(srcDoc).toContain('activeScope.init');
      expect(srcDoc).toContain('activeScope.onAction');
      expect(srcDoc).toContain('ACTION');
      expect(srcDoc).toContain('UPDATE_PARAMS');
    });
  });

  describe('CodeSandboxService', () => {
    it('accurately identifies executable vs static languages to prevent fake Run buttons', () => {
      // Executable
      expect(CodeSandboxService.isExecutableLanguage('html')).toBe(true);
      expect(CodeSandboxService.isExecutableLanguage('javascript')).toBe(true);
      expect(CodeSandboxService.isExecutableLanguage('typescript')).toBe(true);
      expect(CodeSandboxService.isExecutableLanguage('python')).toBe(true);
      expect(CodeSandboxService.isExecutableLanguage('py')).toBe(true);
      expect(CodeSandboxService.isExecutableLanguage('react')).toBe(true);

      // Static (Run button should be hidden)
      expect(CodeSandboxService.isExecutableLanguage('json')).toBe(false);
      expect(CodeSandboxService.isExecutableLanguage('sql')).toBe(false);
      expect(CodeSandboxService.isExecutableLanguage('markdown')).toBe(false);
      expect(CodeSandboxService.isExecutableLanguage('text')).toBe(false);
      expect(CodeSandboxService.isExecutableLanguage('css')).toBe(false);
    });

    it('strips markdown fences from code before compilation', () => {
      const fenced = '```python\nprint("Hello World")\n```';
      const clean = CodeSandboxService.cleanCodeContent(fenced);
      expect(clean).toBe('print("Hello World")');
    });

    it('compiles sandboxed Python runtime document with console and error capture', () => {
      const pyDoc = CodeSandboxService.compileSrcDoc('print("Test Python Execution")', '', '', 'python');
      expect(pyDoc).toContain('id="console"');
      expect(pyDoc).toContain('skulpt');
      expect(pyDoc).toContain('Test Python Execution');
      expect(pyDoc).toContain('fallbackRun');
      expect(pyDoc).not.toContain('data-learny-theme');
      expect(pyDoc).toContain('#090d16');
      expect(pyDoc).toContain('#f1f5f9');
    });

    it('compiles sandboxed HTML and JS safely', () => {
      const htmlDoc = CodeSandboxService.compileSrcDoc('<h1>Hello</h1>', 'h1 { color: red; }', '', 'html');
      expect(htmlDoc).toContain('<h1>Hello</h1>');
      expect(htmlDoc).toContain('h1 { color: red; }');

      const jsDoc = CodeSandboxService.compileSrcDoc('console.log("Hello JS");', '', '', 'javascript');
      expect(jsDoc).toContain('consoleBox');
      expect(jsDoc).toContain('console.log');
    });
  });
});


describe('saved HTML preview theme', () => {
  it('injects viewport and theme into complete documents with uppercase tags', () => {
    const html = CodeSandboxService.compileSrcDoc('<!doctype html><HTML><HEAD><meta name="viewport" content="width=800"></HEAD><BODY><button>Start</button></BODY></HTML>', 'button{background:blue}', 'window.ready=true');
    expect(html.match(/name="viewport"/g)).toHaveLength(1);
    expect(html).toContain('width=device-width');
    expect(html).toContain('data-learny-theme');
    expect(html.indexOf('data-learny-theme')).toBeGreaterThan(html.indexOf('button{background:blue}'));
    expect(html).toContain('flex-wrap');
    expect(html).not.toContain('Object.defineProperty(Context.prototype');
    expect(html).toContain('window.ready=true');
  });
  it('themes fragments and documents without an explicit head without rewriting model code', () => {
    for (const code of ['<canvas width="750" height="250"></canvas>', '<html><body><canvas width="750"></canvas></body></html>']) {
      const html = CodeSandboxService.compileSrcDoc(code);
      expect(html).toContain('data-learny-theme');
      expect(html).toContain('--ink:#0a0a0a');
      expect(html).toContain('max-width:100%');
      expect(html).toContain('width="750"');
    }
  });
});
