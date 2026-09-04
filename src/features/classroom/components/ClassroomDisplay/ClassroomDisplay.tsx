import { Maximize2 } from 'lucide-react';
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
import { resolveBoardImageUrl } from '../../utils/boardImageUtils';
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
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    getItemStyle
  } = useClassroomDisplay(gridItems);

  const hasContent = orderedItems.length > 0 || Boolean(activeQuestion && activeQuestion.trim().length > 0);

  return (
    <div
      className={styles.displayContainer}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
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
          <div className={styles.boardBody}>
            {orderedItems.length > 0 ? (
              <div className={`${styles.boardGridContainer} ${isSingleItem ? styles.singleItemGrid : ''} ${isCompact ? styles.compactGrid : ''}`}>
                {orderedItems.map((item, idx) => {
                  const itemStyle = getItemStyle(item.id);
                  const isFocused = idx === orderedItems.length - 1; // Most recent active item being discussed
                  const isMulti = orderedItems.length > 1;

                  return (
                    <div
                      key={item.id}
                      className={`${styles.gridItemCard} ${styles.draggableCard} ${getSpanClass(item.gridSpan, styles)} ${
                        isMulti && isFocused ? styles.focusedCard : isMulti ? styles.referenceCard : ''
                      }`}
                      style={itemStyle}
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
                          <img
                            src={resolveBoardImageUrl(item.content)}
                            alt={item.title || 'Educational Image'}
                            className={styles.boardImage}
                            loading="lazy"
                            onError={(e) => {
                              (e.target as HTMLImageElement).classList.add(styles.imageHidden);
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
                        <GridItemTypewriter text={item.content} />
                      )}
                    </div>
                  );
                })}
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
