import React, { useMemo } from 'react';
import { sanitizeSvg } from '@/core/utils/sanitizer';
import styles from './ClassroomDisplay.module.css';

interface DrawingRendererProps {
  content: string;
}

export const DrawingRenderer: React.FC<DrawingRendererProps> = ({ content }) => {
  // Simple heuristic: If it starts with <svg, it's an SVG. Otherwise, we might just render it raw or as text.
  const isSvg = content.trim().toLowerCase().startsWith('<svg');
  const safeSvg = useMemo(() => (isSvg ? sanitizeSvg(content) : ''), [content, isSvg]);

  return (
    <div className={styles.graphWrapper}>
      <div className={styles.graphHeader}>
        <span className={styles.graphBadge}>DRAWING</span>
      </div>
      {isSvg ? (
        <div 
          className={styles.graphSvg} 
          dangerouslySetInnerHTML={{ __html: safeSvg }} 
        />
      ) : (
        <div className={styles.graphSvg}>
          {/* Fallback if it's not an SVG */}
          <pre>{content}</pre>
        </div>
      )}
    </div>
  );
};
