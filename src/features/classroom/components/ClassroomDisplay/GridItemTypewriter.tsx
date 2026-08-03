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
          h1: ({ node, ...props }) => <h1 className={styles.markdownH1} {...props} />,
          h2: ({ node, ...props }) => <h2 className={styles.markdownH2} {...props} />,
          h3: ({ node, ...props }) => <h3 className={styles.markdownH3} {...props} />,
          p: ({ node, ...props }) => <p className={styles.markdownP} {...props} />,
          ul: ({ node, ...props }) => <ul className={styles.markdownUl} {...props} />,
          ol: ({ node, ...props }) => <ol className={styles.markdownOl} {...props} />,
          li: ({ node, ...props }) => <li className={styles.markdownLi} {...props} />,
          strong: ({ node, ...props }) => <strong className={styles.markdownStrong} {...props} />
        }}
      >
        {formattedContent + (isTyping ? ' |' : '')}
      </ReactMarkdown>
    </div>
  );
};
