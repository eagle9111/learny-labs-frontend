import React, { useEffect, useRef } from 'react';
import mermaid from 'mermaid';
import styles from './MermaidRenderer.module.css';

interface MermaidRendererProps {
  content: string;
}

export const MermaidRenderer: React.FC<MermaidRendererProps> = ({ content }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize mermaid configuration
    mermaid.initialize({
      startOnLoad: false,
      theme: 'base',
      themeVariables: {
        fontFamily: 'Inter, system-ui, sans-serif',
        primaryColor: '#eef2ff',
        primaryTextColor: '#1f2937',
        primaryBorderColor: '#6366f1',
        lineColor: '#9ca3af',
        secondaryColor: '#f3f4f6',
        tertiaryColor: '#ffffff'
      },
      securityLevel: 'loose',
    });

    const renderDiagram = async () => {
      if (!containerRef.current) return;
        const id = `mermaid-${Math.random().toString(36).substring(7)}`;
      try {
        
        // Sanitize the content: replace escaped literal newlines \n with actual newlines
        // because the AI sometimes sends stringified newlines like "graph TD\\n A-->B"
        // Also auto-quote bracket node labels containing special characters like () or +-
        const cleanContent = content
          .replace(/\\n/g, '\n')
          .replace(/\[([^"\[\]]*[()+\-=<>][^"\[\]]*)\]/g, '["$1"]');
        
        const { svg } = await mermaid.render(id, cleanContent);
        if (containerRef.current) {
          containerRef.current.innerHTML = svg;
        }
      } catch (e) {
        // Clean up stranded elements left in the document body by Mermaid upon error
        const strandedElement = document.getElementById('d' + id);
        if (strandedElement) {
          strandedElement.remove();
        }
        
        // Also clean up any other stranded error SVGs
        document.querySelectorAll('svg[id^="dmermaid-"]').forEach(el => el.remove());

        if (containerRef.current) {
          // Gracefully hide the error from the user's board
          containerRef.current.innerHTML = `<div style="text-align: center; padding: 20px; color: var(--color-text-secondary); font-size: 0.85rem; opacity: 0.7;">Visual unavailable</div>`;
        }
      }
    };

    renderDiagram();
  }, [content]);

  return (
    <div className={styles.wrapper}>
      <div className={styles.container} ref={containerRef} />
    </div>
  );
};
