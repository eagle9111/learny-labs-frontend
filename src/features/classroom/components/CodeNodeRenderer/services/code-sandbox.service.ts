import { simulationDocumentStyles, simulationDocumentRuntime, simulationPaletteRuntime } from '../../SimulationRenderer/services/simulation-theme';
import { CodeLanguage } from '../types/code-node.types';

export class CodeSandboxService {
  /**
   * Safely escapes string to avoid closing script tags early or breaking out of script context.
   */
  private static escapeScriptContent(script: string): string {
    return script.replace(/<\/script/gi, '<\\/script');
  }

  /**
   * Escapes HTML special characters for safe literal text presentation.
   */
  public static escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  /**
   * Checks if language is a web client language that can be rendered directly in a browser context.
   */
  public static isWebLanguage(lang: string): boolean {
    const normalized = (lang || '').toLowerCase().trim();
    return (
      normalized === CodeLanguage.HTML ||
      normalized === CodeLanguage.XML ||
      normalized === CodeLanguage.JAVASCRIPT ||
      normalized === CodeLanguage.TYPESCRIPT ||
      normalized === CodeLanguage.REACT ||
      normalized === 'js' ||
      normalized === 'ts' ||
      normalized === 'jsx' ||
      normalized === 'tsx'
    );
  }

  /**
   * Checks if language is executable in the sandbox (Web or Python).
   * Static languages (JSON, SQL, Markdown, CSS standalone) return false so fake Run buttons are hidden.
   */
  public static isExecutableLanguage(lang: string): boolean {
    const normalized = (lang || '').toLowerCase().trim();
    return (
      this.isWebLanguage(normalized) ||
      normalized === CodeLanguage.PYTHON ||
      normalized === 'py'
    );
  }

  /**
   * Strips markdown fences (e.g. ```python ... ```) if present in raw code strings.
   */
  public static cleanCodeContent(code: string): string {
    let clean = (code || '').trim();
    if (clean.startsWith('```')) {
      clean = clean.replace(/^```[a-zA-Z0-9_-]*\n?/, '').replace(/\n?```$/, '').trim();
    }
    return clean;
  }

  /**
   * Compiles safe sandboxed srcDoc HTML string for the iframe.
   */
  public static compileSrcDoc(code: string, css = '', js = '', lang = 'html'): string {
    const normalizedLang = (lang || 'html').toLowerCase().trim();
    let document = this.compileDocument(code, css, js, normalizedLang);
    if (normalizedLang === CodeLanguage.HTML || normalizedLang === CodeLanguage.XML) {
      const bootstrap = `<meta name="viewport" content="width=device-width, initial-scale=1"><script>${simulationPaletteRuntime}</script>`;
      const theme = `<style data-learny-theme>${simulationDocumentStyles}</style><script>${simulationDocumentRuntime}</script>`;
      document = document.replace(/<meta\b[^>]*name=["']viewport["'][^>]*>/gi, '');
      if (/<head\b[^>]*>/i.test(document)) {
        document = document.replace(/<head\b[^>]*>/i, match => match + bootstrap);
        document = document.replace(/<\/head\s*>/i, theme + '</head>');
      } else {
        document = document.replace(/<html\b[^>]*>/i, match => match + `<head>${bootstrap}${theme}</head>`);
      }
    }
    return document;
  }

  private static compileDocument(code: string, css: string = '', js: string = '', lang: string = 'html'): string {
    const normalizedLang = (lang || 'html').toLowerCase().trim();
    const cleanCode = this.cleanCodeContent(code);
    const safeJs = this.escapeScriptContent(js);
    const safeCodeJs = this.escapeScriptContent(cleanCode);

    // 1. HTML / XML Rendering
    if (normalizedLang === CodeLanguage.HTML || normalizedLang === CodeLanguage.XML) {
      const isFullDoc = cleanCode.toLowerCase().includes('<!doctype') || cleanCode.toLowerCase().includes('<html');

      if (isFullDoc) {
        let fullDoc = cleanCode;
        if (css) {
          if (/<\/head\s*>/i.test(fullDoc)) {
            fullDoc = fullDoc.replace(/<\/head\s*>/i, `<style>${css}</style></head>`);
          } else {
            fullDoc = `<style>${css}</style>` + fullDoc;
          }
        }
        if (safeJs) {
          if (/<\/body\s*>/i.test(fullDoc)) {
            fullDoc = fullDoc.replace(/<\/body\s*>/i, `<script>${safeJs}</script></body>`);
          } else {
            fullDoc = fullDoc + `<script>${safeJs}</script>`;
          }
        }
        return fullDoc;
      }

      return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 16px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #0f172a;
      background: #ffffff;
      line-height: 1.5;
    }
    ${css}
  </style>
</head>
<body>
  ${cleanCode}
  ${
    safeJs
      ? `<script>
    try {
      ${safeJs}
    } catch (err) {
      console.error('Runtime error:', err);
    }
  </script>`
      : ''
  }
</body>
</html>`;
    }

    // 2. JavaScript / TypeScript Execution Console
    if (
      normalizedLang === CodeLanguage.JAVASCRIPT ||
      normalizedLang === CodeLanguage.TYPESCRIPT ||
      normalizedLang === 'js' ||
      normalizedLang === 'ts'
    ) {
      return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%;
      height: 100%;
      min-height: 100%;
      background: #090d16 !important;
      color: #f1f5f9 !important;
    }
    body {
      padding: 14px 16px;
      font-family: 'JetBrains Mono', 'Fira Code', 'Cascadia Code', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 13px;
      line-height: 1.6;
    }
    #console { display: flex; flex-direction: column; gap: 3px; }
    .log-row {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      padding: 3px 6px;
      border-radius: 4px;
      background: transparent;
      word-break: break-all;
      white-space: pre-wrap;
      font-family: inherit;
      color: #f1f5f9 !important;
    }
    .log-info { color: #f1f5f9 !important; }
    .log-warn { border-left: 3px solid #f59e0b; color: #fef08a !important; background: rgba(245, 158, 11, 0.12); padding-left: 8px; border-radius: 0 4px 4px 0; }
    .log-error { border-left: 3px solid #ef4444; color: #fca5a5 !important; background: rgba(239, 68, 68, 0.15); padding-left: 8px; border-radius: 0 4px 4px 0; }
    .log-empty { color: #94a3b8 !important; font-style: italic; }
  </style>
</head>
<body>
  <div id="console"></div>
  <script>
    (function() {
      const consoleBox = document.getElementById('console');
      let count = 0;

      function append(type, args) {
        count++;
        const row = document.createElement('div');
        row.className = 'log-row log-' + type;
        const text = args.map(arg => {
          if (arg === null) return 'null';
          if (arg === undefined) return 'undefined';
          if (typeof arg === 'object') {
            try { return JSON.stringify(arg, null, 2); } catch (e) { return String(arg); }
          }
          return String(arg);
        }).join(' ');
        row.textContent = text;
        consoleBox.appendChild(row);
      }

      console.log = function(...args) { append('info', args); };
      console.info = function(...args) { append('info', args); };
      console.warn = function(...args) { append('warn', args); };
      console.error = function(...args) { append('error', args); };

      window.onerror = function(msg, url, line) {
        append('error', ['[Uncaught] ' + msg + ' (Line ' + line + ')']);
        return true;
      };

      try {
        ${safeCodeJs}
      } catch (err) {
        append('error', [err && err.message ? 'Error: ' + err.message : String(err)]);
      }

      if (count === 0) {
        const empty = document.createElement('div');
        empty.className = 'log-empty';
        empty.textContent = '// Code executed successfully with no console output';
        consoleBox.appendChild(empty);
      }
    })();
  </script>
</body>
</html>`;
    }

    // 3. Python Execution Console (Skulpt engine with instant zero-storage fallback)
    if (normalizedLang === CodeLanguage.PYTHON || normalizedLang === 'py') {
      const safeEscapedPy = JSON.stringify(cleanCode);
      return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%;
      height: 100%;
      min-height: 100%;
      background: #090d16 !important;
      color: #f1f5f9 !important;
    }
    body {
      padding: 14px 16px;
      font-family: 'JetBrains Mono', 'Fira Code', 'Cascadia Code', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 13px;
      line-height: 1.6;
    }
    #console { display: flex; flex-direction: column; gap: 3px; }
    .log-row {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      padding: 3px 6px;
      border-radius: 4px;
      background: transparent;
      word-break: break-all;
      white-space: pre-wrap;
      font-family: inherit;
      color: #f1f5f9 !important;
    }
    .log-info { color: #f1f5f9 !important; }
    .log-warn { border-left: 3px solid #f59e0b; color: #fef08a !important; background: rgba(245, 158, 11, 0.12); padding-left: 8px; border-radius: 0 4px 4px 0; }
    .log-error { border-left: 3px solid #ef4444; color: #fca5a5 !important; background: rgba(239, 68, 68, 0.15); padding-left: 8px; border-radius: 0 4px 4px 0; }
    .log-status { color: #94a3b8 !important; font-style: italic; }
  </style>
</head>
<body>
  <div id="console"></div>
  <script>
    (function() {
      const consoleBox = document.getElementById('console');
      const pyCode = ${safeEscapedPy};

      function append(type, text) {
        const row = document.createElement('div');
        row.className = 'log-row log-' + type;
        row.textContent = text;
        consoleBox.appendChild(row);
      }

      function fallbackRun(code) {
        consoleBox.innerHTML = '';
        try {
          const scope = {};
          const lines = code.split('\\n');
          let printed = 0;

          for (let rawLine of lines) {
            let line = rawLine.trim();
            if (!line || line.startsWith('#')) continue;

            const assignMatch = line.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\\s*=\\s*(.+)$/);
            if (assignMatch && !line.startsWith('print(')) {
              const varName = assignMatch[1];
              const valExpr = assignMatch[2];
              try {
                const jsExpr = valExpr
                  .replace(/\\bTrue\\b/g, 'true')
                  .replace(/\\bFalse\\b/g, 'false')
                  .replace(/\\bNone\\b/g, 'null');
                scope[varName] = new Function('scope', 'with(scope) { return (' + jsExpr + '); }')(scope);
              } catch(e) {
                scope[varName] = valExpr;
              }
              continue;
            }

            const printMatch = line.match(/^print\\((.*)\\)$/);
            if (printMatch) {
              let inner = printMatch[1].trim();
              if (inner.startsWith('f"') || inner.startsWith("f'")) {
                let str = inner.slice(2, -1);
                str = str.replace(/\\{([^}]+)\\}/g, (_, exp) => {
                  try {
                    return new Function('scope', 'with(scope) { return (' + exp + '); }')(scope);
                  } catch(e) {
                    return exp;
                  }
                });
                append('info', str);
                printed++;
              } else {
                try {
                  const jsExpr = inner
                    .replace(/\\bTrue\\b/g, 'true')
                    .replace(/\\bFalse\\b/g, 'false')
                    .replace(/\\bNone\\b/g, 'null');
                  const res = new Function('scope', 'with(scope) { return (' + jsExpr + '); }')(scope);
                  append('info', String(res));
                } catch(e) {
                  append('info', inner);
                }
                printed++;
              }
            }
          }

          if (printed === 0) {
            append('status', '// Python code executed successfully with no console output');
          }
        } catch (err) {
          append('error', 'Execution Error: ' + (err && err.message ? err.message : String(err)));
        }
      }

      function runWithSkulpt() {
        if (typeof Sk === 'undefined') {
          fallbackRun(pyCode);
          return;
        }

        consoleBox.innerHTML = '';
        let buffer = '';

        function outf(text) {
          buffer += text;
          if (buffer.indexOf('\\n') !== -1) {
            const parts = buffer.split('\\n');
            for (let i = 0; i < parts.length - 1; i++) {
              append('info', parts[i]);
            }
            buffer = parts[parts.length - 1];
          }
        }

        function builtinRead(x) {
          if (Sk.builtinFiles === undefined || Sk.builtinFiles["files"][x] === undefined) {
            throw "File not found: '" + x + "'";
          }
          return Sk.builtinFiles["files"][x];
        }

        try {
          Sk.configure({
            output: outf,
            read: builtinRead,
            __future__: Sk.python3
          });

          const promise = Sk.misceval.asyncToPromise(function() {
            return Sk.importMainWithBody("<stdin>", false, pyCode, true);
          });

          promise.then(
            function() {
              if (buffer.length > 0) {
                append('info', buffer);
              }
              if (consoleBox.children.length === 0) {
                append('status', '// Python code executed successfully with no console output');
              }
            },
            function(err) {
              if (buffer.length > 0) {
                append('info', buffer);
              }
              append('error', err ? err.toString() : 'Python Error');
            }
          );
        } catch (e) {
          fallbackRun(pyCode);
        }
      }

      // Check if Skulpt is already loaded in window
      if (typeof Sk !== 'undefined') {
        runWithSkulpt();
      } else {
        // Run immediate fallback for instantaneous output, then upgrade with Skulpt if needed
        fallbackRun(pyCode);

        const skScript = document.createElement('script');
        skScript.src = 'https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/skulpt.min.js';
        skScript.onload = function() {
          const stdlib = document.createElement('script');
          stdlib.src = 'https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/skulpt-stdlib.js';
          stdlib.onload = function() {
            runWithSkulpt();
          };
          document.head.appendChild(stdlib);
        };
        document.head.appendChild(skScript);
      }
    })();
  </script>
</body>
</html>`;
    }

    // 4. Static representation for SQL / JSON / CSS / Markdown / Plain Text
    const safeEscaped = this.escapeHtml(cleanCode);
    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%;
      height: 100%;
      min-height: 100%;
      background: #090d16 !important;
      color: #f1f5f9 !important;
    }
    body {
      padding: 16px;
      font-family: 'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 13px;
      line-height: 1.6;
      white-space: pre-wrap;
      word-break: break-word;
    }
  </style>
</head>
<body>${safeEscaped}</body>
</html>`;
  }
}
