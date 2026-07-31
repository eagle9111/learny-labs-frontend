import React, { useState, useEffect, useRef } from 'react';
import { ClassroomDisplayProps } from './interfaces/classroom-display.interface';
import { useChalkSound } from '../../hooks/useChalkSound';
import { TextFormattingService } from '@/core/services/text_formatting.service';
import styles from './ClassroomDisplay.module.css';

// SVG Visualizer for Mathematical Concepts, Differential Equations, & Graphs
const BoardVisualizer: React.FC<{ text: string }> = ({ text }) => {
  const lower = text.toLowerCase();

  const isIntegralOrDE = lower.includes('integral') || lower.includes('differential') || lower.includes('di/dt') || lower.includes('energy') || lower.includes('system');
  const isGraph = lower.includes('graph') || lower.includes('f(x)=') || lower.includes('y=') || lower.includes('plot') || lower.includes('sin') || lower.includes('cos') || lower.includes('x^2');

  if (!isIntegralOrDE && !isGraph) return null;

  const width = 340;
  const height = 180;
  const originX = width / 2;
  const originY = height / 2;
  const scale = 22;

  // Render Phase Space Level Sets for First Integrals & DEs
  if (isIntegralOrDE) {
    return (
      <div className={styles.graphWrapper}>
        <div className={styles.graphHeader}>
          <span className={styles.graphBadge}>PHASE SPACE TRAJECTORIES</span>
          <span className={styles.graphFormula}>dI/dt = 0 ⇒ I(x,y) = C</span>
        </div>
        <svg width={width} height={height} className={styles.graphSvg}>
          {/* Grid lines */}
          {[-4, -2, 2, 4].map((i) => (
            <React.Fragment key={i}>
              <line x1={originX + i * scale} y1={0} x2={originX + i * scale} y2={height} stroke="rgba(255,255,255,0.06)" strokeDasharray="3,3" />
              <line x1={0} y1={originY - i * scale} x2={width} y2={originY - i * scale} stroke="rgba(255,255,255,0.06)" strokeDasharray="3,3" />
            </React.Fragment>
          ))}

          {/* Axes */}
          <line x1={0} y1={originY} x2={width} y2={originY} stroke="rgba(255,255,255,0.3)" strokeWidth={1.5} />
          <line x1={originX} y1={0} x2={originX} y2={height} stroke="rgba(255,255,255,0.3)" strokeWidth={1.5} />

          {/* Axis Labels */}
          <text x={width - 16} y={originY - 6} fill="rgba(255,255,255,0.5)" fontSize={10}>x</text>
          <text x={originX + 8} y={14} fill="rgba(255,255,255,0.5)" fontSize={10}>y</text>

          {/* Level curves I(x, y) = C (Ellipses / Orbits) */}
          {[30, 55, 80].map((r, idx) => (
            <ellipse
              key={r}
              cx={originX}
              cy={originY}
              rx={r * 1.3}
              ry={r}
              fill="none"
              stroke={idx === 0 ? '#60a5fa' : idx === 1 ? '#34d399' : '#a78bfa'}
              strokeWidth={2}
              strokeDasharray={idx === 0 ? 'none' : '4,3'}
              className={styles.animatedCurve}
            />
          ))}

          {/* Solution Trajectory Labels */}
          <text x={originX + 45} y={originY - 34} fill="#60a5fa" fontSize={10} fontWeight="bold">I = C₁</text>
          <text x={originX + 75} y={originY - 58} fill="#34d399" fontSize={10} fontWeight="bold">I = C₂</text>
        </svg>
      </div>
    );
  }

  // Render Function Curve Plotter
  const generatePath = () => {
    const points: string[] = [];

    for (let px = 0; px <= width; px += 2) {
      const x = (px - originX) / scale;
      let y = 0;

      if (lower.includes('sin')) {
        y = Math.sin(x);
      } else if (lower.includes('cos')) {
        y = Math.cos(x);
      } else if (lower.includes('x^2') || lower.includes('x²')) {
        y = Math.pow(x, 2) / 3;
      } else if (lower.includes('x^3') || lower.includes('x³')) {
        y = Math.pow(x, 3) / 8;
      } else {
        y = Math.sin(x) * 1.2;
      }

      const py = originY - y * scale;
      if (py >= 0 && py <= height) {
        points.push(`${px.toFixed(1)},${py.toFixed(1)}`);
      }
    }

    return points.length > 0 ? `M ${points.join(' L ')}` : '';
  };

  const pathD = generatePath();

  return (
    <div className={styles.graphWrapper}>
      <div className={styles.graphHeader}>
        <span className={styles.graphBadge}>FUNCTION PLOT</span>
        <span className={styles.graphFormula}>{text.slice(0, 35)}</span>
      </div>
      <svg width={width} height={height} className={styles.graphSvg}>
        {[-4, -2, 2, 4].map((i) => (
          <React.Fragment key={i}>
            <line x1={originX + i * scale} y1={0} x2={originX + i * scale} y2={height} stroke="rgba(255,255,255,0.06)" strokeDasharray="3,3" />
            <line x1={0} y1={originY - i * scale} x2={width} y2={originY - i * scale} stroke="rgba(255,255,255,0.06)" strokeDasharray="3,3" />
          </React.Fragment>
        ))}

        <line x1={0} y1={originY} x2={width} y2={originY} stroke="rgba(255,255,255,0.3)" strokeWidth={1.5} />
        <line x1={originX} y1={0} x2={originX} y2={height} stroke="rgba(255,255,255,0.3)" strokeWidth={1.5} />

        <text x={width - 15} y={originY - 6} fill="rgba(255,255,255,0.5)" fontSize={11}>X</text>
        <text x={originX + 8} y={15} fill="rgba(255,255,255,0.5)" fontSize={11}>Y</text>

        {pathD && <path d={pathD} fill="none" stroke="#60a5fa" strokeWidth={2.5} className={styles.animatedCurve} />}
      </svg>
    </div>
  );
};

// Format numbered list items if applicable
const renderListItems = (text: string) => {
  const items = text.split(/(?=[1-9][\)\.]\s)/).filter(Boolean);
  if (items.length <= 1) return text;
  return (
    <div className={styles.listContainer}>
      {items.map((item, idx) => (
        <div key={idx} className={styles.listItem}>
          <span className={styles.listNumber}>{idx + 1}</span>
          <span className={styles.listText}>{item.replace(/^[1-9][\)\.]\s*/, '')}</span>
        </div>
      ))}
    </div>
  );
};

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

  const isNumberedList = text.match(/(^|\n|\s)([1-9][\)\.])\s/);

  return (
    <>
      {isNumberedList ? (
        renderListItems(TextFormattingService.formatForBoard(displayedText))
      ) : (
        <div className={styles.explanationText}>
          {TextFormattingService.formatForBoard(displayedText)}
          {displayedText.length < text.length && <span className={styles.blinkingCursor}>|</span>}
        </div>
      )}
    </>
  );
};

export const ClassroomDisplay: React.FC<ClassroomDisplayProps> = ({
  isPaused,
  isCompleted,
  onResume,
  activeExplanation,
  gridItems = []
}) => {
  const [displayedText, setDisplayedText] = useState<string>('');
  const [isErasing, setIsErasing] = useState<boolean>(false);
  const lastTimestampRef = useRef<string | null>(null);
  const targetTextRef = useRef<string>('');
  const { playChalkScratch } = useChalkSound();

  // Track target text update & erase animation on new board notes
  useEffect(() => {
    if (!activeExplanation?.text) {
      setDisplayedText('');
      targetTextRef.current = '';
      lastTimestampRef.current = null;
      return;
    }

    const fullText = activeExplanation.text;
    targetTextRef.current = fullText;
    const isNewNote = activeExplanation.timestamp !== lastTimestampRef.current;

    if (isNewNote) {
      lastTimestampRef.current = activeExplanation.timestamp;
      setIsErasing(true);
      setDisplayedText('');

      const eraseTimer = setTimeout(() => {
        setIsErasing(false);
      }, 280);

      return () => clearTimeout(eraseTimer);
    }
  }, [activeExplanation]);

  // Smooth Adaptive Chalk Typewriter Animation Loop
  useEffect(() => {
    if (isErasing) return;

    const timer = setInterval(() => {
      setDisplayedText((prev) => {
        const target = targetTextRef.current;
        if (prev.length < target.length) {
          const diff = target.length - prev.length;
          const charsToAdd = diff > 30 ? 6 : diff > 10 ? 3 : 2;
          playChalkScratch();
          return target.slice(0, prev.length + charsToAdd);
        }
        return prev;
      });
    }, 25);

    return () => clearInterval(timer);
  }, [isErasing, playChalkScratch]);

  // Detect board content types
  const lowerText = (activeExplanation?.text || '').toLowerCase();
  const isNumberedList = (activeExplanation?.text || '').match(/(^|\n|\s)([1-9][\)\.])\s/);
  const isNoteCard = lowerText.includes('note:') || lowerText.includes('key point');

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
                        src={item.content}
                        alt={item.title || 'Educational Image'}
                        className={styles.boardImage}
                        loading="lazy"
                        onError={(e) => {
                          // Fallback if image load fails
                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600&auto=format&fit=crop';
                        }}
                      />
                      {item.title && <div className={styles.imageTitle}>{item.title}</div>}
                      {item.description && <div className={styles.imageDescription}>{item.description}</div>}
                    </div>
                  ) : (
                    <>
                      <BoardVisualizer text={item.content} />
                      <GridItemTypewriter text={item.content} />
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : activeExplanation ? (
        /* Pure Rich Board Explanation View */
        <div className={`${styles.boardCard} ${isNoteCard ? styles.noteCardBorder : ''}`}>
          <div className={styles.boardBody}>
            <BoardVisualizer text={activeExplanation.text} />

            {isNumberedList ? (
              renderListItems(TextFormattingService.formatForBoard(displayedText))
            ) : (
              <div className={styles.explanationText}>
                {TextFormattingService.formatForBoard(displayedText)}
                <span className={styles.blinkingCursor}>|</span>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
};
