import { LearningCardRenderer } from '../LearningCard/LearningCard';
import { isLearningCardType } from '../../services/learning-card.service';
import React from 'react';
import { createPortal } from 'react-dom';
import { X, Trash2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import { BoardGridItem } from '../../interfaces/board-grid.interface';
import { DrawingRenderer } from './DrawingRenderer';
import { JsonTableRenderer } from '../JsonTableRenderer/JsonTableRenderer';
import { JsonChartRenderer } from '../JsonChartRenderer/JsonChartRenderer';
import { JsonQuizRenderer } from '../JsonQuizRenderer/JsonQuizRenderer';
import { MermaidRenderer } from '../MermaidRenderer/MermaidRenderer';
import { SimulationRenderer } from '../SimulationRenderer/SimulationRenderer';
import { CodeNodeRenderer } from '../CodeNodeRenderer/CodeNodeRenderer';
import { TextFormattingService } from '@/core/services/text_formatting.service';
import { resolveBoardImageUrl, isProtectedDocumentUrl } from '../../utils/boardImageUtils';
import { AuthenticatedBoardImage } from '../AuthenticatedBoardImage/AuthenticatedBoardImage';
import { formatApiUrl } from '@/core/apis/api_helpers';
import styles from './ClassroomDisplay.module.css';
import { useNodeModal } from './hooks/useNodeModal';

interface NodeModalProps {
  item: BoardGridItem | null;
  onClose: () => void;
  onRemoveItem?: (id: string) => void;
  sessionId?: string;
  onUpdateItemContent?: (id: string, content: string) => void;
}

export const NodeModal: React.FC<NodeModalProps> = ({ item, onClose, onRemoveItem, sessionId, onUpdateItemContent }) => {
  const { mounted, dialogRef } = useNodeModal(Boolean(item), onClose);

  if (!item || !mounted) return null;
  const rawContent = (item.content || '').trim();
  if (!rawContent || ['null', 'undefined', 'none', '{}', '[]'].includes(rawContent.toLowerCase())) {
    return null;
  }

  if (item.contentType === 'simulation') {
    return createPortal(
      <div className={styles.simulationModalOverlay} onClick={onClose}>
        <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={item.title || 'Interactive simulation'} tabIndex={-1} className={styles.simulationModalContainer} onClick={(e) => e.stopPropagation()}>
          <div className={styles.sheetHandle} aria-hidden="true" />
          {onRemoveItem && (
            <button
              className={styles.simulationModalDeleteBtn}
              onClick={() => {
                onRemoveItem(item.id);
                onClose();
              }}
              title="Remove simulation from board"
              aria-label="Remove simulation from board"
            >
              <Trash2 size={16} />
            </button>
          )}
          <button className={styles.simulationModalCloseBtn} onClick={onClose} title="Close simulation" aria-label="Close simulation">
            <X size={20} />
          </button>
          <SimulationRenderer
            content={item.content}
            mode="full"
            itemId={item.id}
            onRemove={onRemoveItem ? () => { onRemoveItem(item.id); onClose(); } : undefined}
          />
        </div>
      </div>,
      document.body
    );
  }

  if (item.contentType === 'code_node') {
    return createPortal(
      <div className={styles.simulationModalOverlay} onClick={onClose}>
        <div className={styles.simulationModalContainer} onClick={(e) => e.stopPropagation()}>
          {onRemoveItem && (
            <button
              className={styles.simulationModalDeleteBtn}
              onClick={() => {
                onRemoveItem(item.id);
                onClose();
              }}
              title="Remove code node from board"
              aria-label="Remove code node from board"
            >
              <Trash2 size={16} />
            </button>
          )}
          <button className={styles.simulationModalCloseBtn} onClick={onClose} title="Close full screen code node">
            <X size={20} />
          </button>
          <CodeNodeRenderer content={item.content} mode="full" />
        </div>
      </div>,
      document.body
    );
  }

  return createPortal(
    <div className={styles.nodeModalOverlay} onClick={onClose}>
      <div 
        className={styles.nodeModalContainer} 
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.nodeModalHeader}>
          <div className={styles.nodeModalHeaderTitle}>
            <h3>{item.title || 'Board Details'}</h3>
          </div>
          <div className={styles.nodeModalHeaderActions}>
            {onRemoveItem && (
              <button
                className={styles.nodeModalDeleteBtn}
                onClick={() => {
                  onRemoveItem(item.id);
                  onClose();
                }}
                title="Remove from board"
                aria-label="Remove card from board"
              >
                <Trash2 size={16} />
              </button>
            )}
            <button
              className={styles.nodeModalCloseBtn}
              onClick={onClose}
              title="Close board details"
              aria-label="Close board details"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className={styles.nodeModalBody}>
          {item.contentType === 'image' || /^\/(?:api\/v1\/|images\/)/i.test(item.content.trim()) || /^https?:\/\/[^\s)]+(\.(png|jpg|jpeg|webp|gif|svg|avif)|\/(images|uploads)\/)/i.test(item.content.trim()) ? (
            <div className={styles.imageCardWrapper}>
              {isProtectedDocumentUrl(item.content) ? (
                <AuthenticatedBoardImage
                  src={resolveBoardImageUrl(item.content)}
                  alt={item.title || 'Document Page'}
                  className={styles.boardImageModal}
                  onError={onClose}
                />
              ) : (
                <img
                  src={resolveBoardImageUrl(item.content)}
                  alt={item.title || 'Educational Image'}
                  className={styles.boardImageModal}
                  referrerPolicy="no-referrer"
                  onError={onClose}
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
              onRemove={onRemoveItem ? () => { onRemoveItem(item.id); onClose(); } : undefined}
              onSolve={(_index, updatedJson) => onUpdateItemContent?.(item.id, updatedJson)}
            />
          ) : item.contentType === 'mermaid_diagram' ? (
            <MermaidRenderer content={item.content} />
          ) : (
            <div className={styles.explanationTextModal}>
              <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkMath]}
                rehypePlugins={[[rehypeKatex, { throwOnError: false, strict: false, trust: true }]]}
                components={{
                  table: ({ node, ...props }) => (
                    <div className={styles.tableWrapper}>
                      <table className={styles.markdownTable} {...props} />
                    </div>
                  ),
                  h1: ({ node, ...props }) => <h1 className={styles.markdownH1} {...props} />,
                  h2: ({ node, ...props }) => <h2 className={styles.markdownH2} {...props} />,
                  h3: ({ node, ...props }) => <h3 className={styles.markdownH3} {...props} />,
                  p: ({ node, ...props }) => <p className={styles.markdownP} {...props} />,
                  ul: ({ node, ...props }) => <ul className={styles.markdownUl} {...props} />,
                  ol: ({ node, ...props }) => <ol className={styles.markdownOl} {...props} />,
                  li: ({ node, ...props }) => <li className={styles.markdownLi} {...props} />,
                  strong: ({ node, ...props }) => <strong className={styles.markdownStrong} {...props} />,
                  pre: ({ node, className, ...props }) => <pre className={`${styles.markdownPre} ${className || ''}`.trim()} {...props} />,
                  code: ({ node, className, ...props }) => <code className={`${styles.markdownCode} ${className || ''}`.trim()} {...props} />,
                  img: ({ node, src, alt, ...props }) => {
                    const srcStr = typeof src === 'string' ? src : '';
                    const finalSrc = srcStr.startsWith('/') ? formatApiUrl(srcStr) : srcStr;
                    return <img src={finalSrc} alt={alt || 'Visual Reference'} className={styles.boardImage} {...props} />;
                  }
                }}
              >
                {TextFormattingService.formatForBoard(item.content)}
              </ReactMarkdown>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
