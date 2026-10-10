import { LearningCardRenderer } from '../LearningCard/LearningCard';
import { isLearningCardType } from '../../services/learning-card.service';
import React from 'react';
import { Maximize2, ChevronUp, Trash2, Loader2 } from 'lucide-react';
import appIcon from '@/assets/logo/learny_labs_icon.png';
import { AIState } from '../../interfaces/classroom.interface';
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
  sessionId,
  isPaused,
  isCompleted,
  idleWarningTime,
  onResume,
  onStayActive,
  gridItems = [],
  activeQuestion,
  aiState,
  isAiSpeaking,
  onRemoveItem,
  onUpdateItemContent,
  pipelineStepLabel,
  isAiLoading,
}) => {
  const isThinking = aiState === AIState.THINKING || Boolean(isAiLoading);
  const {
    activeModalItem,
    setActiveModalItem,
    closeModal,
    openCard,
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
    markItemFailed,
    retryFailedItem,
    failedItemIds,
    itemErrorHandlers,
  } = useClassroomDisplay(gridItems);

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
            <p>Take a breath! You can resume whenever you are ready.</p>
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
      ) : (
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
                      data-board-card
                      className={`${styles.gridItemCard} ${getSpanClass(item.gridSpan, styles)} ${
                        item.contentType === 'simulation' ? styles.simulationCard : ''
                      } ${
                        isMulti && isFocused ? styles.focusedCard : isMulti ? styles.referenceCard : ''
                      }`}
                    >
                      {item.contentType !== 'simulation' && (
                        <div className={styles.cardActionHeader}>
                          <div className={styles.cardHeaderLeft}>
                            {item.title && !['null', 'undefined', 'none'].includes(item.title.trim().toLowerCase()) ? (
                              <span className={styles.cardItemTitle}>{item.title}</span>
                            ) : null}
                          </div>
                          <div className={styles.cardHeaderActions}>
                            <button
                              className={styles.cardHeaderBtn}
                              onClick={(event) => openCard(item, event.currentTarget)}
                              title="Inspect in full modal"
                              aria-label="Expand card to modal"
                            >
                              <Maximize2 size={14} />
                            </button>
                            {onRemoveItem && (
                              <button
                                className={styles.cardHeaderDeleteBtn}
                                onClick={(event) => {
                                  event.stopPropagation();
                                  onRemoveItem(item.id);
                                }}
                                title="Remove from board"
                                aria-label="Remove card from board"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        </div>
                      )}

                      {item.contentType === 'image' || /^\/(?:api\/v1\/|images\/)/i.test(item.content.trim()) || /^https?:\/\/[^\s)]+(\.(png|jpg|jpeg|webp|gif|svg|avif)|\/(images|uploads)\/)/i.test(item.content.trim()) ? (
                        <div className={styles.imageCardWrapper}>
                          {failedItemIds.has(item.id) ? (
                            <div className={styles.imageErrorState}>
                              <p role="alert" className={styles.imageErrorText}>This visual could not load.</p>
                              <button
                                type="button"
                                className={styles.imageRetryBtn}
                                onClick={() => retryFailedItem(item.id)}
                              >
                                Retry Visual
                              </button>
                            </div>
                          ) : isProtectedDocumentUrl(item.content) ? (
                            <AuthenticatedBoardImage
                              src={resolveBoardImageUrl(item.content)}
                              alt={item.title || 'Document Page'}
                              className={styles.boardImage}
                              onError={itemErrorHandlers.get(item.id)}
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
                      ) : isLearningCardType(item.contentType) ? (
                        <LearningCardRenderer type={item.contentType} content={item.content} />
                      ) : item.contentType === 'json_table' ? (
                        <JsonTableRenderer content={item.content} />
                      ) : item.contentType === 'json_chart' ? (
                        <JsonChartRenderer content={item.content} />
                      ) : item.contentType === 'json_quiz' ? (
                        <JsonQuizRenderer
                          jsonString={item.content}
                          sessionId={sessionId}
                          itemId={item.id}
                          onRemove={onRemoveItem ? () => onRemoveItem(item.id) : undefined}
                          onSolve={(_index, updatedJson) => onUpdateItemContent?.(item.id, updatedJson)}
                        />
                      ) : item.contentType === 'mermaid_diagram' ? (
                        <MermaidRenderer content={item.content} />
                      ) : item.contentType === 'simulation' ? (
                        <div className={styles.simulationCardWrapper}>
                          {activeModalItem?.id === item.id ? (
                            <button type="button" className={styles.simulationLauncher} onClick={() => setActiveModalItem(null)}>Return simulation to board</button>
                          ) : <SimulationRenderer content={item.content} mode="compact" itemId={item.id} onRemove={onRemoveItem ? () => onRemoveItem(item.id) : undefined} />}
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
            ) : activeQuestion && !['null', 'undefined', 'none'].includes(activeQuestion.trim().toLowerCase()) ? (
              <div className={`${styles.boardGridContainer} ${styles.singleItemGrid}`}>
                <div className={`${styles.gridItemCard} ${styles.focusedCard}`}>
                  <div className={styles.cardActionHeader}>
                    <div className={styles.cardHeaderLeft}>
                      <span className={styles.cardItemTitle}>Current Inquiry</span>
                    </div>
                  </div>
                  <GridItemTypewriter text={activeQuestion} />
                </div>
              </div>
            ) : (
              <div className={styles.emptyBoardState}>
                <div className={styles.emptyBoardIcon}>
                  {isThinking ? (
                    <Loader2 size={24} className={styles.thinkingBannerSpinner} />
                  ) : (
                    <img src={appIcon.src} alt="Learny Labs" className={styles.emptyBoardLogo} />
                  )}
                </div>
                <p className={styles.emptyBoardText}>
                  {isThinking
                    ? (pipelineStepLabel || 'Learny Labs Tutor is preparing lesson materials on the board...')
                    : 'Learny Labs Tutor is ready. Ask a question or start speaking!'}
                </p>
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
      )}

      {/* Node Modal Inspection Popup */}
      <NodeModal
        item={activeModalItem}
        onClose={closeModal}
        onRemoveItem={onRemoveItem}
        sessionId={sessionId}
        onUpdateItemContent={onUpdateItemContent}
      />
    </div>
  );
};
