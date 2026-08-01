import React, { useMemo } from 'react';
import styles from './JsonTableRenderer.module.css';

interface JsonTableRendererProps {
  content: string;
}

interface TableData {
  columns: string[];
  rows: string[][];
}

export const JsonTableRenderer: React.FC<JsonTableRendererProps> = ({ content }) => {
  const tableData = useMemo<TableData | null>(() => {
    try {
      let cleanContent = content.trim();
      let parsed = null;
      
      // AI sometimes generates trailing characters like '}}' or '```'. 
      // We iteratively strip the last character until JSON.parse succeeds.
      while (cleanContent.length > 10) {
        try {
          parsed = JSON.parse(cleanContent);
          break; // Success!
        } catch (e) {
          // If it fails, remove the last character and try again
          cleanContent = cleanContent.slice(0, -1);
        }
      }

      if (parsed && Array.isArray(parsed.columns) && Array.isArray(parsed.rows)) {
        return parsed as TableData;
      }
      return null;
    } catch (e) {
      console.error('Failed to parse json_table content', e);
      return null;
    }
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
