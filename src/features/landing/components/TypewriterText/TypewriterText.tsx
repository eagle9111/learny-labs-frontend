'use client';

import React from 'react';
import { useTypewriter } from '../../hooks/useTypewriter';
import styles from './TypewriterText.module.css';

interface TypewriterTextProps {
  text: string;
  speed?: number;
  delay?: number;
  className?: string;
  showCursor?: boolean;
  enabled?: boolean;
  onComplete?: () => void;
}

export const TypewriterText: React.FC<TypewriterTextProps> = ({
  text,
  speed = 8,
  delay = 0,
  className = '',
  showCursor = true,
  enabled = true,
  onComplete,
}) => {
  const { displayedText, isTyping, isComplete, containerRef } = useTypewriter({
    text,
    speed,
    delay,
    enabled,
    onComplete,
  });

  return (
    <span
      ref={containerRef}
      className={`${styles.typewriterContainer} ${className}`}
      aria-label={text}
    >
      <span className={styles.textSpan}>{displayedText}</span>
      {showCursor && enabled && !isComplete && (
        <span
          className={`${styles.cursor} ${
            isTyping ? styles.cursorTyping : styles.cursorBlinking
          }`}
          aria-hidden="true"
        />
      )}
    </span>
  );
};
