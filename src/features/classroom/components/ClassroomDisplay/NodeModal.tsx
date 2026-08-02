import React, { useState } from 'react';
import { Copy, Check, X } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import { BoardGridItem } from '../../interfaces/board-grid.interface';
import { DrawingRenderer } from './DrawingRenderer';
import { JsonTableRenderer } from '../JsonTableRenderer/JsonTableRenderer';
import { JsonChartRenderer } from '../JsonChartRenderer/JsonChartRenderer';
import { MermaidRenderer } from '../MermaidRenderer/MermaidRenderer';
import { TextFormattingService } from '@/core/services/text_formatting.service';
import styles from './ClassroomDisplay.module.css';

interface NodeModalProps {
  item: BoardGridItem | null;
  onClose: () => void;
}

export const NodeModal: React.FC<NodeModalProps> = ({ item, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!item) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(item.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={styles.nodeModalOverlay} onClick={onClose}>
      <div className={styles.nodeModalContainer} onClick={(e) => e.stopPropagation()}>
        <div className={styles.nodeModalHeader}>
          <div className={styles.nodeModalHeaderTitle}>
            <h3>{item.title || 'Board Details'}</h3>
          </div>
          <div className={styles.nodeModalHeaderActions}>
            <button className={styles.nodeModalBtn} onClick={handleCopy} title="Copy content">
              {copied ? <Check size={16} className={styles.copiedIcon} /> : <Copy size={16} />}
            </button>
            <button className={styles.nodeModalCloseBtn} onClick={onClose} title="Close popup">
              <X size={16} />
            </button>
          </div>
        </div>

        <div className={styles.nodeModalBody}>
          {item.contentType === 'image' ? (
            <div className={styles.imageCardWrapper}>
              <img
                src={item.content.match(/!\[.*?\]\((.*?)\)/) ? item.content.match(/!\[.*?\]\((.*?)\)/)![1] : item.content}
                alt={item.title || 'Educational Image'}
                className={styles.boardImageModal}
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
            <div className={styles.explanationTextModal}>
              <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkMath]}
                rehypePlugins={[rehypeKatex]}
                components={{
                  table: ({node, ...props}) => <div className={styles.tableWrapper}><table className={styles.markdownTable} {...props} /></div>
                }}
              >
                {TextFormattingService.formatForBoard(item.content)}
              </ReactMarkdown>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
