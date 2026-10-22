import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import styles from './MermaidRenderer.module.css';

interface MermaidRendererProps {
  content: string;
}

// Preserve shape delimiters, class/ER syntax and mindmap indentation verbatim.
export function sanitizeMermaid(raw: string): string {
  let cleaned = (raw || '').trim()
    .replace(/^```(?:mermaid)?\s*/i, '').replace(/\s*```$/, '').trim()
    .replace(/\\n/g, '\n').replace(/\r/g, '');
  if (!cleaned) return '';
  const header = /^(?:(?:graph|flowchart)\s+(?:TB|TD|BT|RL|LR)\b|(?:sequenceDiagram|classDiagram|stateDiagram(?:-v2)?|erDiagram|gantt|pie|gitGraph|journey|quadrantChart|mindmap|timeline|sankey-beta|xychart(?:-beta)?|block-beta|packet-beta|architecture-beta|kanban|requirementDiagram|C4Context|C4Container|C4Component|C4Dynamic|C4Deployment|zenuml|radar-beta|treemap-beta)\b)/m;
  const match = header.exec(cleaned);
  if (!match) return `graph TD\n${cleaned}`;
  const prefix = cleaned.slice(0, match.index).trim();
  if (prefix && !prefix.startsWith('---') && !prefix.startsWith('%%')) {
    cleaned = cleaned.slice(match.index);
  }
  return cleaned;
}

// Only retry this narrow repair after the original flowchart fails to parse.
// Never treat nested shape delimiters (circles, cylinders, subroutines) as labels.
function repairFlowchartLabels(source: string): string {
  if (!/^(?:graph|flowchart)\b/m.test(source)) return source;
  return source.replace(/\b([A-Za-z_][\w-]*)\[([^"\[\]\n]+)\](?![\]\)])/g,
    (match, id: string, label: string) => /[(){}]/.test(label)
      ? `${id}["${label.replace(/"/g, "'")}"]` : match);
}

export const MermaidRenderer: React.FC<MermaidRendererProps> = ({ content }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fallbackSteps, setFallbackSteps] = useState<string[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    setFallbackSteps(null);
    if (containerRef.current) containerRef.current.innerHTML = '';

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
      securityLevel: 'strict',
      suppressErrorRendering: true,
    });

    const renderDiagram = async () => {
      if (!containerRef.current) return;
      const id = `mermaid-${Math.random().toString(36).substring(2, 9)}`;
      const cleanContent = sanitizeMermaid(content);

      try {
        let result;
        try {
          result = await mermaid.render(id, cleanContent);
        } catch (error) {
          const repaired = repairFlowchartLabels(cleanContent);
          if (repaired === cleanContent || cancelled) throw error;
          document.getElementById('d' + id)?.remove();
          result = await mermaid.render(id + '-retry', repaired);
        }
        if (!cancelled && containerRef.current) {
          containerRef.current.innerHTML = result.svg;
          // Keep wide trees readable; the wrapper scrolls instead of shrinking
          // every label to fit the board card.
          const svg = containerRef.current.querySelector('svg');
          const viewBox = svg?.getAttribute('viewBox')?.trim().split(/\s+/).map(Number);
          if (svg && viewBox?.length === 4 && viewBox[2] > 0) {
            svg.style.width = `${viewBox[2]}px`;
            svg.style.maxWidth = 'none';
            svg.style.height = 'auto';
          }
          setFallbackSteps(null);
        }
      } catch {
        if (cancelled) return;
        // Clean up stranded elements left in the document body by Mermaid upon error
        const strandedElement = document.getElementById('d' + id);
        if (strandedElement) {
          strandedElement.remove();
        }
        document.getElementById('d' + id + '-retry')?.remove();

        // Parse lines into a structured fallback list if Mermaid syntax parsing fails
        const lines = cleanContent
          .replace(/^```(?:mermaid)?\s*/i, '')
          .replace(/\s*```$/, '')
          .split(/[\n;]/)
          .map(l => l.trim().replace(/^graph\s+\w+/i, '').replace(/-->|->|==>/g, '→').replace(/["\[\]\(\)\{\}]/g, ' ').trim())
          .filter(l => l.length > 1);

        if (lines.length > 0) {
          setFallbackSteps(lines);
        } else if (containerRef.current) {
          containerRef.current.innerHTML = `<div class="${styles.emptyNotice}">Diagram content updated</div>`;
        }
      }
    };

    void renderDiagram();
    return () => { cancelled = true; };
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
      ) : null}
      <div className={styles.container} ref={containerRef} hidden={!!fallbackSteps} />
    </div>
  );
};
