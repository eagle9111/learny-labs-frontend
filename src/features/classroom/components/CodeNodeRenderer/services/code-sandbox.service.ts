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
   * Compiles safe sandboxed srcDoc HTML string for the iframe.
   */
  public static compileSrcDoc(code: string, css: string = '', js: string = '', lang: string = 'html'): string {
    const normalizedLang = (lang || 'html').toLowerCase().trim();
    const safeJs = this.escapeScriptContent(js);
    const safeCodeJs = this.escapeScriptContent(code);

    // 1. HTML / XML Rendering
    if (normalizedLang === CodeLanguage.HTML || normalizedLang === CodeLanguage.XML) {
      const isFullDoc = code.toLowerCase().includes('<!doctype') || code.toLowerCase().includes('<html');

      if (isFullDoc) {
        let fullDoc = code;
        if (css) {
          if (fullDoc.includes('</head>')) {
            fullDoc = fullDoc.replace('</head>', `<style>${css}</style></head>`);
          } else {
            fullDoc = `<style>${css}</style>` + fullDoc;
          }
        }
        if (safeJs) {
          if (fullDoc.includes('</body>')) {
            fullDoc = fullDoc.replace('</body>', `<script>${safeJs}</script></body>`);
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
  ${code}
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
    body {
      padding: 14px 16px;
      background: #090d16;
      color: #f1f5f9;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 12.5px;
      line-height: 1.6;
    }
    #console { display: flex; flex-direction: column; gap: 4px; }
    .log-row {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      padding: 4px 6px;
      border-radius: 4px;
      background: rgba(255, 255, 255, 0.02);
      border-left: 2px solid transparent;
      word-break: break-all;
      white-space: pre-wrap;
    }
    .log-info { border-left-color: #38bdf8; color: #bae6fd; }
    .log-warn { border-left-color: #f59e0b; color: #fde68a; background: rgba(245, 158, 11, 0.08); }
    .log-error { border-left-color: #ef4444; color: #fca5a5; background: rgba(239, 68, 68, 0.1); }
    .log-empty { color: #64748b; font-style: italic; }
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

    // 3. Static representation for Python / SQL / JSON / CSS
    const safeEscaped = this.escapeHtml(code);
    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      padding: 16px;
      background: #090d16;
      color: #e2e8f0;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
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
