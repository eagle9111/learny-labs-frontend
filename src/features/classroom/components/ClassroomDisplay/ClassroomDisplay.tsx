import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import { DrawingRenderer } from './DrawingRenderer';
import { JsonTableRenderer } from '../JsonTableRenderer/JsonTableRenderer';
import { JsonChartRenderer } from '../JsonChartRenderer/JsonChartRenderer';
import { MermaidRenderer } from '../MermaidRenderer/MermaidRenderer';
import { ClassroomDisplayProps } from './interfaces/classroom-display.interface';
import { useChalkSound } from '../../hooks/useChalkSound';
import { TextFormattingService } from '@/core/services/text_formatting.service';
import styles from './ClassroomDisplay.module.css';



const GridItemTypewriter: React.FC<{ text: string }> = ({ text }) => {
  const [displayedText, setDisplayedText] = useState('');
  const { playChalkScratch } = useChalkSound();

  useEffect(() => {
    let i = 0;
    const timer = setInterval(() => {
      if (i < text.length) {
        const charsToAdd = text.length - i > 30 ? 6 : text.length - i > 10 ? 3 : 2;
        i = Math.min(i + charsToAdd, text.length);
        setDisplayedText(text.slice(0, i));
        if (i % 2 === 0) playChalkScratch(); // Don't overplay the sound
      } else {
        clearInterval(timer);
      }
    }, 25);
    return () => clearInterval(timer);
  }, [text, playChalkScratch]);

  return (
    <div className={styles.explanationText}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          table: ({node, ...props}) => <div className={styles.tableWrapper}><table className={styles.markdownTable} {...props} /></div>,
          p: ({node, ...props}) => <span className={styles.markdownP} {...props} />
        }}
      >
        {TextFormattingService.formatForBoard(displayedText) + (displayedText.length < text.length ? ' |' : '')}
      </ReactMarkdown>
    </div>
  );
};

export const ClassroomDisplay: React.FC<ClassroomDisplayProps> = ({
  isPaused,
  isCompleted,
  idleWarningTime,
  onResume,
  onStayActive,
  gridItems = []
}) => {
  const getSpanClass = (span: number) => {
    switch (span) {
      case 1: return styles.gridSpan1;
      case 2: return styles.gridSpan2;
      case 3: return styles.gridSpan3;
      case 4: return styles.gridSpan4;
      case 6: return styles.gridSpan6;
      default: return styles.gridSpan12;
    }
  };

  const getPriorityClass = (priority: string) => {
    if (priority === 'high') return styles.priorityHigh;
    if (priority === 'medium') return styles.priorityMedium;
    return styles.priorityLow;
  };

  return (
    <div className={styles.displayContainer}>
      {isCompleted ? (
        <div className={styles.pauseOverlay}>
          <div className={styles.pauseContent}>
            <h2>Session Completed</h2>
            <p>You can review all session transcripts via the floating Transcripts button.</p>
          </div>
        </div>
      ) : isPaused ? (
        <div className={styles.pauseOverlay}>
          <div className={styles.pauseContent}>
            <h2>Session Paused</h2>
            <p>Your session was automatically paused due to inactivity.</p>
            <button className={styles.resumeButton} onClick={onResume}>
              Click to Resume
            </button>
          </div>
        </div>
      ) : (idleWarningTime !== null && idleWarningTime !== undefined) ? (
        <div className={styles.pauseOverlay}>
          <div className={styles.pauseContent}>
            <h2>Are you still there?</h2>
            <p>Session will automatically pause in {idleWarningTime} seconds.</p>
            <button className={styles.resumeButton} onClick={onStayActive}>
              Stay Active
            </button>
          </div>
        </div>
      ) : gridItems.length > 0 ? (
        /* Multi-card Dynamic Grid View */
        <div className={styles.boardCard}>
          <div className={styles.boardBody}>
            <div className={styles.boardGridContainer}>
              {gridItems.map((item) => (
                <div
                  key={item.id}
                  className={`${styles.gridItemCard} ${getSpanClass(item.gridSpan)}`}
                >
                  {item.contentType === 'image' ? (
                    <div className={styles.imageCardWrapper}>
                      <img
                        src={item.content.match(/!\[.*?\]\((.*?)\)/) ? item.content.match(/!\[.*?\]\((.*?)\)/)![1] : item.content}
                        alt={item.title || 'Educational Image'}
                        className={styles.boardImage}
                        loading="lazy"
                        style={{
                          aspectRatio: (item.width && item.height) ? `${item.width} / ${item.height}` : 'auto'
                        }}
                        onError={(e) => {
                          // Hide image if it fails to load
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                      {item.title && <div className={styles.imageTitle}>{item.title}</div>}
                      {item.description && <div className={styles.imageDescription}>{item.description}</div>}
                    </div>
                  ) : item.contentType === 'drawing' || item.contentType === 'graph' ? (
                    <DrawingRenderer content={item.content} />
                  ) : item.contentType === 'json_table' ? (
                    <JsonTableRenderer content={item.content} />
                  ) : item.contentType === 'json_chart' ? (
                    <JsonChartRenderer content={item.content} />
                  ) : item.contentType === 'mermaid_diagram' ? (
                    <MermaidRenderer content={item.content} />
                  ) : (
                    <>
                      <GridItemTypewriter text={item.content} />
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
