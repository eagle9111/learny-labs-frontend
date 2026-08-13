import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import styles from './MermaidRenderer.module.css';

interface MermaidRendererProps {
  content: string;
}

function sanitizeMermaid(raw: string): string {
  if (!raw) return '';
  let cleaned = raw.trim();

  // Strip markdown code fences (```mermaid ... ``` or ``` ... ```)
  cleaned = cleaned.replace(/^```(?:mermaid)?\s*/i, '').replace(/\s*```$/, '').trim();

  // Handle literal escaped newlines
  cleaned = cleaned.replace(/\\n/g, '\n').replace(/\r/g, '');

  // If no diagram type header is present, default to graph TD
  const hasHeader = /^(graph|flowchart|sequenceDiagram|classDiagram|stateDiagram|erDiagram|gantt|pie|gitGraph|journey|quadrantChart|mindmap)/i.test(cleaned);
  if (!hasHeader) {
    cleaned = `graph TD\n${cleaned}`;
  }

  // Auto-quote unquoted bracket node labels containing special characters: A[Label (with parens)] -> A["Label (with parens)"]
  cleaned = cleaned.replace(/([A-Za-z0-9_-]+)\[([^"\[\]\n]+)\]/g, (match, id, text) => {
    const trimmed = text.trim();
    if (trimmed.startsWith('"') && trimmed.endsWith('"')) return match;
    return `${id}["${trimmed.replace(/"/g, "'")}"]`;
  });

  // Auto-quote unquoted rounded node labels: A(Label) -> A("Label")
  cleaned = cleaned.replace(/([A-Za-z0-9_-]+)\(([^"\(\)\n]+)\)/g, (match, id, text) => {
    const trimmed = text.trim();
    if (trimmed.startsWith('"') && trimmed.endsWith('"')) return match;
    return `${id}("${trimmed.replace(/"/g, "'")}")`;
  });

  // Auto-quote unquoted diamond node labels: A{Label} -> A{"Label"}
  cleaned = cleaned.replace(/([A-Za-z0-9_-]+)\{([^"\{\}\n]+)\}/g, (match, id, text) => {
    const trimmed = text.trim();
    if (trimmed.startsWith('"') && trimmed.endsWith('"')) return match;
    return `${id}{"${trimmed.replace(/"/g, "'")}"}`;
  });

  return cleaned;
}

export const MermaidRenderer: React.FC<MermaidRendererProps> = ({ content }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fallbackSteps, setFallbackSteps] = useState<string[] | null>(null);

  useEffect(() => {
    // Initialize mermaid configuration with app theme colors
    mermaid.initialize({
      startOnLoad: false,
      theme: 'base',
      themeVariables: {
        fontFamily: 'Outfit, Plus Jakarta Sans, system-ui, sans-serif',
        primaryColor: '#f1f5f9',
        primaryTextColor: '#111827',
        primaryBorderColor: '#111827',
        lineColor: '#64748b',
        secondaryColor: '#ffffff',
        tertiaryColor: '#f8fafc',
        mainBkg: '#ffffff',
        nodeBorder: '#111827',
        clusterBkg: '#f8fafc',
        titleColor: '#111827',
        edgeLabelBackground: '#ffffff'
      },
      securityLevel: 'loose',
    });

    const renderDiagram = async () => {
      if (!containerRef.current) return;
      const id = `mermaid-${Math.random().toString(36).substring(2, 9)}`;
      const cleanContent = sanitizeMermaid(content);

      try {
        const { svg } = await mermaid.render(id, cleanContent);
        if (containerRef.current) {
          containerRef.current.innerHTML = svg;
          setFallbackSteps(null);
        }
      } catch (e) {
        // Clean up stranded elements left in the document body by Mermaid upon error
        const strandedElement = document.getElementById('d' + id);
        if (strandedElement) {
          strandedElement.remove();
        }
        document.querySelectorAll('svg[id^="dmermaid-"]').forEach(el => el.remove());

        // Parse lines into a structured fallback list if Mermaid syntax parsing fails
        const lines = content
          .replace(/^```(?:mermaid)?\s*/i, '')
          .replace(/\s*```$/, '')
          .split(/[\n;]/)
          .map(l => l.trim().replace(/^graph\s+\w+/i, '').replace(/-->|->|==>/g, '→').replace(/["\[\]\(\)\{\}]/g, ' ').trim())
          .filter(l => l.length > 1);

        if (lines.length > 0) {
          setFallbackSteps(lines);
        } else if (containerRef.current) {
          containerRef.current.innerHTML = `<div style="text-align: center; padding: 16px; color: var(--color-text-secondary); font-size: 0.85rem;">Diagram content updated</div>`;
        }
      }
    };

    renderDiagram();
  }, [content]);

  return (
    <div className={styles.wrapper}>
      {fallbackSteps ? (
        <div className={styles.fallbackContainer}>
          <div className={styles.fallbackTitle}>Diagram Overview</div>
          <div className={styles.fallbackList}>
            {fallbackSteps.map((step, idx) => (
              <div key={idx} className={styles.fallbackItem}>
                <span className={styles.fallbackBullet}>•</span>
                <span>{step}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className={styles.container} ref={containerRef} />
      )}
    </div>
  );
};
