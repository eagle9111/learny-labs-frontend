import React, { useRef, useLayoutEffect, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import { TextFormattingService } from '@/core/services/text_formatting.service';
import { useTypewriter } from '../../hooks/useTypewriter';
import { formatApiUrl } from '@/core/apis/api_helpers';
import styles from './ClassroomDisplay.module.css';

interface GridItemTypewriterProps {
  text: string;
  onProgress?: () => void;
}

// Dedicated Pre component with scroll position memory to prevent horizontal scroll reset on mobile
const MarkdownPre: React.FC<React.HTMLAttributes<HTMLPreElement>> = ({ className, children, ...props }) => {
  const preRef = useRef<HTMLPreElement>(null);
  const scrollLeftRef = useRef<number>(0);

  const handleScroll = useCallback((e: React.UIEvent<HTMLPreElement>) => {
    scrollLeftRef.current = e.currentTarget.scrollLeft;
  }, []);

  // Synchronously restore scroll position before browser paint
  useLayoutEffect(() => {
    if (preRef.current && scrollLeftRef.current > 0) {
      preRef.current.scrollLeft = scrollLeftRef.current;
    }
  });

  return (
    <pre
      ref={preRef}
      className={`${styles.markdownPre} ${className || ''}`.trim()}
      onScroll={handleScroll}
      {...props}
    >
      {children}
    </pre>
  );
};

// Stable Markdown components definition to prevent React from tearing down and recreating DOM nodes
const MARKDOWN_COMPONENTS: React.ComponentProps<typeof ReactMarkdown>['components'] = {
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
  pre: ({ node, className, children, ...props }) => (
    <MarkdownPre className={className} {...props}>
      {children}
    </MarkdownPre>
  ),
  code: ({ node, className, ...props }) => <code className={`${styles.markdownCode} ${className || ''}`.trim()} {...props} />,
  img: ({ node, src, alt, ...props }) => {
    const srcStr = typeof src === 'string' ? src : '';
    const finalSrc = srcStr.startsWith('/') ? formatApiUrl(srcStr) : srcStr;
    return <img src={finalSrc} alt={alt || 'Visual Reference'} className={styles.boardImage} {...props} />;
  }
};

// Detect and convert AI's unwanted JSON output in text blocks to Markdown
const preprocessText = (rawText: string): string => {
  const normalizedText = TextFormattingService.formatForBoard(rawText);
  const trimmed = normalizedText.trim();

  // If text is purely an image URL, convert to markdown image
  if (/^https?:\/\/[^\s)]+(\.(png|jpg|jpeg|webp|gif|svg|avif)|\/(images|documents|uploads)\/)/i.test(trimmed) && !trimmed.includes(' ')) {
    return `![Study Material Image](${trimmed})`;
  }

  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const parsed = JSON.parse(trimmed);
      let listItems: string[] | undefined = undefined;
      
      if (Array.isArray(parsed.steps)) listItems = parsed.steps;
      else if (Array.isArray(parsed.options)) listItems = parsed.options;
      else if (Array.isArray(parsed.items)) listItems = parsed.items;
      else if (Array.isArray(parsed.points)) listItems = parsed.points;

      if (parsed.title && listItems) {
        return `### ${parsed.title}\n\n${listItems.map((item: string) => `- ${item}`).join('\n')}`;
      } else if (listItems) {
        return listItems.map((item: string) => `- ${item}`).join('\n');
      }
    } catch (e) {
      // Not valid JSON, return original
    }
  }
  return normalizedText;
};

const GridItemTypewriterComponent: React.FC<GridItemTypewriterProps> = ({ text, onProgress }) => {
  const preprocessedText = React.useMemo(() => preprocessText(text), [text]);
  const { formattedContent, isTyping } = useTypewriter(preprocessedText, onProgress);

  // Fast-path: Only load heavy KaTeX AST transforms when math symbols are actually present
  const hasMath = React.useMemo(() => {
    return formattedContent.includes('$') || formattedContent.includes('\\');
  }, [formattedContent]);

  const remarkPlugins: React.ComponentProps<typeof ReactMarkdown>['remarkPlugins'] = React.useMemo(() => {
    return hasMath ? [remarkGfm, remarkMath] : [remarkGfm];
  }, [hasMath]);

  const rehypePlugins: React.ComponentProps<typeof ReactMarkdown>['rehypePlugins'] = React.useMemo(() => {
    return hasMath ? [[rehypeKatex, { throwOnError: false, strict: false, trust: true }]] : [];
  }, [hasMath]);

  return (
    <div className={styles.explanationText}>
      <ReactMarkdown
        remarkPlugins={remarkPlugins}
        rehypePlugins={rehypePlugins}
        components={MARKDOWN_COMPONENTS}
      >
        {formattedContent + (isTyping ? ' |' : '')}
      </ReactMarkdown>
    </div>
  );
};

export const GridItemTypewriter = React.memo(GridItemTypewriterComponent);
