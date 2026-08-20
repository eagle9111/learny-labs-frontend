'use client';

import React, { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import { TextFormattingService } from '@/core/services/text_formatting.service';
import styles from './QuizMathRenderer.module.css';

export interface QuizMathRendererProps {
  text: string;
  className?: string;
  inline?: boolean;
}

export const QuizMathRenderer: React.FC<QuizMathRendererProps> = ({
  text,
  className,
  inline = false,
}) => {
  const formattedText = useMemo(() => {
    return TextFormattingService.formatForBoard(text || '');
  }, [text]);

  return (
    <div
      className={`${inline ? styles.inlineContainer : styles.blockContainer} ${className || ''}`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          p: ({ children }) => (inline ? <>{children}</> : <p className={styles.paragraph}>{children}</p>),
          strong: ({ children }) => <strong className={styles.strong}>{children}</strong>,
          em: ({ children }) => <em className={styles.emphasis}>{children}</em>,
          code: ({ children }) => <code className={styles.codeSnippet}>{children}</code>,
        }}
      >
        {formattedText}
      </ReactMarkdown>
    </div>
  );
};
