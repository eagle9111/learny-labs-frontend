import React, { useMemo } from 'react';
import styles from './JsonTableRenderer.module.css';

interface JsonTableRendererProps {
  content: string;
}

interface TableData {
  columns: string[];
  rows: string[][];
}

function parseMarkdownTable(md: string): TableData | null {
  const lines = md.trim().split('\n').map((l) => l.trim()).filter(Boolean);
  const tableLines = lines.filter((l) => l.includes('|'));
  if (tableLines.length < 2) return null;

  const extractCells = (line: string): string[] => {
    let cells = line.split('|');
    if (cells.length > 0 && !cells[0].trim()) cells = cells.slice(1);
    if (cells.length > 0 && !cells[cells.length - 1].trim()) cells = cells.slice(0, -1);
    return cells.map((c) => c.trim());
  };

  const headers = extractCells(tableLines[0]);
  if (!headers.length) return null;

  let startRow = 1;
  if (tableLines.length > 1) {
    const isDivider = tableLines[1].replace(/[:|\-\s,]/g, '').length === 0;
    if (isDivider) startRow = 2;
  }

  const rows: string[][] = [];
  for (let i = startRow; i < tableLines.length; i++) {
    let cells = extractCells(tableLines[i]);
    if (cells.length < headers.length) {
      cells = cells.concat(new Array(headers.length - cells.length).fill(''));
    } else if (cells.length > headers.length) {
      cells = cells.slice(0, headers.length);
    }
    rows.push(cells);
  }

  return { columns: headers, rows };
}

function normalizeRawTableContent(raw: string): TableData | null {
  if (!raw || typeof raw !== 'string') return null;

  let clean = raw.trim();
  clean = clean.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

  // 1. Try markdown table first if pipes exist without JSON structure
  if (clean.includes('|') && !clean.startsWith('{') && !clean.startsWith('[')) {
    const mdResult = parseMarkdownTable(clean);
    if (mdResult) return mdResult;
  }

  // 2. Parse JSON with auto-repair
  let parsed: unknown = null;
  let curr = clean;
  while (curr.length > 5) {
    try {
      parsed = JSON.parse(curr);
      break;
    } catch {
      curr = curr.slice(0, -1);
    }
  }

  if (typeof parsed === 'string') {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      // keep parsed as is
    }
  }

  if (parsed && typeof parsed === 'object') {
    if (!Array.isArray(parsed)) {
      const obj = parsed as Record<string, unknown>;
      const rawCols = (obj.columns || obj.headers || obj.col_names || obj.colNames || obj.fields) as unknown;
      const rawRows = (obj.rows || obj.data || obj.items) as unknown;

      let columns: string[] = [];
      if (Array.isArray(rawCols)) {
        columns = rawCols.map((c) => String(c ?? ''));
      }

      const rows: string[][] = [];
      if (Array.isArray(rawRows)) {
        for (const r of rawRows) {
          if (Array.isArray(r)) {
            rows.push(r.map((cell) => String(cell ?? '')));
          } else if (r && typeof r === 'object') {
            const rObj = r as Record<string, unknown>;
            if (!columns.length) {
              columns = Object.keys(rObj);
            }
            rows.push(columns.map((c) => String(rObj[c] ?? '')));
          } else {
            rows.push([String(r ?? '')]);
          }
        }
      }

      if (columns.length || rows.length) {
        if (!columns.length && rows.length) {
          columns = rows[0].map((_, idx) => `Col ${idx + 1}`);
        }
        return { columns, rows };
      }
    } else if (Array.isArray(parsed) && parsed.length > 0) {
      if (typeof parsed[0] === 'object' && !Array.isArray(parsed[0])) {
        const columns = Object.keys(parsed[0] as Record<string, unknown>);
        const rows = (parsed as Record<string, unknown>[]).map((item) =>
          columns.map((col) => String(item[col] ?? ''))
        );
        return { columns, rows };
      } else if (Array.isArray(parsed[0])) {
        const columns = (parsed[0] as unknown[]).map((c) => String(c ?? ''));
        const rows = (parsed.slice(1) as unknown[][]).map((row) =>
          (row || []).map((cell) => String(cell ?? ''))
        );
        return { columns, rows };
      }
    }
  }

  // 3. Fallback markdown table parse
  const mdResult = parseMarkdownTable(clean);
  if (mdResult) return mdResult;

  return null;
}

export const JsonTableRenderer: React.FC<JsonTableRendererProps> = ({ content }) => {
  const tableData = useMemo<TableData | null>(() => {
    return normalizeRawTableContent(content);
  }, [content]);

  if (!tableData) {
    return (
      <div className={styles.errorMessage}>
        Invalid table data format. Could not render table.
      </div>
    );
  }

  return (
    <div className={styles.tableWrapper}>
      <table className={styles.jsonTable}>
        <thead>
          <tr>
            {tableData.columns.map((col, index) => (
              <th key={index}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tableData.rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
