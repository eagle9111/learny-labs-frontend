import { Maximize2 } from 'lucide-react';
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
import styles from './ClassroomDisplay.module.css';

export const ClassroomDisplay: React.FC<ClassroomDisplayProps> = ({
  isPaused,
  isCompleted,
  idleWarningTime,
  onResume,
  onStayActive,
  gridItems = []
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
      ) : orderedItems.length > 0 ? (
        /* Multi-card Dynamic Grid View */
        <div className={styles.boardCard}>
          <div className={styles.boardBody}>
            <div className={`${styles.boardGridContainer} ${isSingleItem ? styles.singleItemGrid : ''} ${isCompact ? styles.compactGrid : ''}`}>
              {orderedItems.map((item, idx) => {
                const itemStyle = getItemStyle(item.id);
                const isFocused = idx === orderedItems.length - 1; // Most recent active item being discussed

                return (
                  <div
                    key={item.id}
                    className={`${styles.gridItemCard} ${styles.draggableCard} ${getSpanClass(item.gridSpan, styles)}`}
                    style={itemStyle}
                  >
                    <div className={styles.cardActionHeader}>
                      <div className={styles.cardHeaderActions}>
                        <button
                          className={styles.cardHeaderBtn}
                          onClick={() => setActiveModalItem(item)}
                          title="Inspect in full modal"
                        >
                          <Maximize2 size={13} />
                        </button>
                      </div>
                    </div>

                    {item.contentType === 'image' || /^https?:\/\/[^\s)]+(\.(png|jpg|jpeg|webp|gif|svg|avif)|\/(images|documents|uploads)\/)/i.test(item.content.trim()) ? (
                      <div className={styles.imageCardWrapper}>
                        <img
                          src={
                            item.content.match(/!\[.*?\]\((https?:\/\/[^\s)]+)\)/)?.[1] ||
                            item.content.match(/(https?:\/\/[^\s'"><]+)/)?.[1] ||
                            item.content
                          }
                          alt={item.title || 'Educational Image'}
                          className={styles.boardImage}
                          loading="lazy"
                          style={{
                            aspectRatio: (item.width && item.height) ? `${item.width} / ${item.height}` : 'auto'
                          }}
                          onError={(e) => {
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
