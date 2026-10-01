import React, { useCallback } from 'react';
import { Maximize2, ChevronUp } from 'lucide-react';
import appIcon from '@/assets/logo/learny_labs_icon.png';
import { DrawingRenderer } from './DrawingRenderer';
import { JsonTableRenderer } from '../JsonTableRenderer/JsonTableRenderer';
import { JsonChartRenderer } from '../JsonChartRenderer/JsonChartRenderer';
import { JsonQuizRenderer } from '../JsonQuizRenderer/JsonQuizRenderer';
import { MermaidRenderer } from '../MermaidRenderer/MermaidRenderer';
import { SimulationRenderer } from '../SimulationRenderer/SimulationRenderer';
import { CodeNodeRenderer } from '../CodeNodeRenderer/CodeNodeRenderer';
import { GridItemTypewriter } from './GridItemTypewriter';
import { NodeModal } from './NodeModal';
import { ClassroomDisplayProps } from './interfaces/classroom-display.interface';
import { useClassroomDisplay } from '../../hooks/useClassroomDisplay';
import { resolveBoardImageUrl, isProtectedDocumentUrl } from '../../utils/boardImageUtils';
import { AuthenticatedBoardImage } from '../AuthenticatedBoardImage/AuthenticatedBoardImage';
import styles from './ClassroomDisplay.module.css';

import { Chip } from '@/core/shared/components/Chip/Chip';

export const ClassroomDisplay: React.FC<ClassroomDisplayProps> = ({
  isPaused,
  isCompleted,
  idleWarningTime,
  onResume,
  onStayActive,
  gridItems = [],
  activeQuestion,
  aiState,
  isAiSpeaking
}) => {
  const {
    activeModalItem,
    setActiveModalItem,
    orderedItems,
    isSingleItem,
    isCompact,
    getSpanClass,
    boardBodyRef,
    bottomAnchorRef,
    isUserScrolledDown,
    scrollToTop,
    handleScroll,
    handleTypewriterProgress,
    markItemFailed
  } = useClassroomDisplay(gridItems);

  // Truly stable per-item error handler cache — prevents recreating closures across renders
  const errorHandlerMapRef = React.useRef<Map<string, () => void>>(new Map());
  const getErrorHandler = useCallback(
    (itemId: string) => {
      let handler = errorHandlerMapRef.current.get(itemId);
      if (!handler) {
        handler = () => markItemFailed(itemId);
        errorHandlerMapRef.current.set(itemId, handler);
      }
      return handler;
    },
    [markItemFailed]
  );

  const hasContent = orderedItems.length > 0 || Boolean(activeQuestion && activeQuestion.trim().length > 0 && !['null', 'undefined', 'none'].includes(activeQuestion.trim().toLowerCase()));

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
            <p>Take a breath! You can resume whenever you're ready.</p>
            <button className={styles.resumeButton} onClick={onResume}>
              Resume Learning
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
      ) : hasContent ? (
        /* Multi-card Dynamic Grid View */
        <div className={styles.boardCard}>
          <div ref={boardBodyRef} className={styles.boardBody} onScroll={handleScroll}>
            {orderedItems.length > 0 ? (
              <div className={`${styles.boardGridContainer} ${isSingleItem ? styles.singleItemGrid : ''} ${isCompact ? styles.compactGrid : ''}`}>
                {orderedItems.map((item, idx) => {
                  const isFocused = idx === 0; // Most recent active item is on TOP!
                  const isMulti = orderedItems.length > 1;

                  return (
                    <div
                      key={item.id}
                      className={`${styles.gridItemCard} ${getSpanClass(item.gridSpan, styles)} ${
                        isMulti && isFocused ? styles.focusedCard : isMulti ? styles.referenceCard : ''
                      }`}
                    >
                      <div className={styles.cardActionHeader}>
                        <div className={styles.cardHeaderLeft}>
                          {isMulti && isFocused ? (
                            <span className={styles.cardGrayNoteActive}>
                              {item.contentType === 'json_quiz' ? 'Interactive Quiz' : 'Active Focus'}
                            </span>
                          ) : isMulti ? (
                            <span className={styles.cardGrayNote}>Reference Note</span>
                          ) : null}
                        </div>
                        <div className={styles.cardHeaderActions}>
                          <button
                            className={styles.cardHeaderBtn}
                            onClick={() => setActiveModalItem(item)}
                            title="Inspect in full modal"
                            aria-label="Expand card to modal"
                          >
                            <Maximize2 size={14} />
                          </button>
                        </div>
                      </div>

                      {item.contentType === 'image' || /^\/(?:api\/v1\/|images\/)/i.test(item.content.trim()) || /^https?:\/\/[^\s)]+(\.(png|jpg|jpeg|webp|gif|svg|avif)|\/(images|uploads)\/)/i.test(item.content.trim()) ? (
                        <div className={styles.imageCardWrapper}>
                          {isProtectedDocumentUrl(item.content) ? (
                            <AuthenticatedBoardImage
                              src={resolveBoardImageUrl(item.content)}
                              alt={item.title || 'Document Page'}
                              className={styles.boardImage}
                              onError={getErrorHandler(item.id)}
                            />
                          ) : (
                            <img
                              src={resolveBoardImageUrl(item.content)}
                              alt={item.title || 'Educational Image'}
                              className={styles.boardImage}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              onError={() => {
                                markItemFailed(item.id);
                              }}
                            />
                          )}
                          {item.title && !['null', 'undefined', 'none'].includes(item.title.trim().toLowerCase()) && (
                            <div className={styles.imageTitle}>{item.title}</div>
                          )}
                          {item.description && !['null', 'undefined', 'none'].includes(item.description.trim().toLowerCase()) && (
                            <div className={styles.imageDescription}>{item.description}</div>
                          )}
                        </div>
                      ) : item.contentType === 'drawing' || item.contentType === 'graph' ? (
                        <DrawingRenderer content={item.content} />
                      ) : item.contentType === 'json_table' ? (
                        <JsonTableRenderer content={item.content} />
                      ) : item.contentType === 'json_chart' ? (
                        <JsonChartRenderer content={item.content} />
                      ) : item.contentType === 'json_quiz' ? (
                        <JsonQuizRenderer jsonString={item.content} />
                      ) : item.contentType === 'mermaid_diagram' ? (
                        <MermaidRenderer content={item.content} />
                      ) : item.contentType === 'simulation' ? (
                        <div className={styles.simulationCardWrapper}>
                          <SimulationRenderer content={item.content} mode="compact" />
                        </div>
                      ) : item.contentType === 'code_node' ? (
                        <div className={styles.simulationCardWrapper}>
                          <CodeNodeRenderer content={item.content} mode="compact" />
                        </div>
                      ) : (
                        <GridItemTypewriter
                          text={item.content}
                        />
                      )}
                    </div>
                  );
                })}
                <div ref={bottomAnchorRef} className={styles.bottomAnchor} />
              </div>
            ) : (
              <div className={styles.emptyBoardState}>
                <div className={styles.emptyBoardIcon}>
                  <img src={appIcon.src} alt="Learny Labs" className={styles.emptyBoardLogo} />
                </div>
                <p className={styles.emptyBoardText}>Learny Labs Tutor is setting up lesson materials on the board...</p>
              </div>
            )}
          </div>

          {/* Floating Jump to Active Focus Button on Mobile when Scrolled Down */}
          {isUserScrolledDown && (
            <button
              type="button"
              className={styles.scrollToTopBtn || styles.scrollToBottomBtn}
              onClick={() => scrollToTop(true)}
              aria-label="Scroll to active focus"
            >
              <ChevronUp size={15} />
              <span>Active focus</span>
            </button>
          )}
        </div>
      ) : null}

      {/* Node Modal Inspection Popup */}
      <NodeModal
        item={activeModalItem}
        onClose={() => setActiveModalItem(null)}
      />
    </div>
  );
};
