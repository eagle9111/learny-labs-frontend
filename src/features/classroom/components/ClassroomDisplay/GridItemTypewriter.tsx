import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import { useTypewriter } from '../../hooks/useTypewriter';
import styles from './ClassroomDisplay.module.css';

interface GridItemTypewriterProps {
  text: string;
}

export const GridItemTypewriter: React.FC<GridItemTypewriterProps> = ({ text }) => {
  const { formattedContent, isTyping } = useTypewriter(text);

  return (
    <div className={styles.explanationText}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          table: ({ node, ...props }) => (
            <div className={styles.tableWrapper}>
              <table className={styles.markdownTable} {...props} />
            </div>
          ),
          p: ({ node, ...props }) => <span className={styles.markdownP} {...props} />
        }}
      >
        {formattedContent + (isTyping ? ' |' : '')}
      </ReactMarkdown>
    </div>
  );
};
