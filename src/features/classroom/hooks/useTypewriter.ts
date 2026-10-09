import { useState, useEffect, useRef } from 'react';
import { TextFormattingService } from '@/core/services/text_formatting.service';

export const useTypewriter = (text: string, onProgress?: () => void) => {
  const [displayedText, setDisplayedText] = useState('');
  const prevTextRef = useRef('');
  const currentIndexRef = useRef(0);
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;

  useEffect(() => {
    const isMobile = typeof window !== 'undefined' && (window.innerWidth <= 768 || 'ontouchstart' in window);

    // If text extends what was previously typed, continue from current index instead of restarting at 0
    let i = 0;
    if (prevTextRef.current && text.startsWith(prevTextRef.current)) {
      i = Math.min(currentIndexRef.current, text.length);
    } else if (displayedText && text.length >= displayedText.length && text.startsWith(displayedText.slice(0, 10))) {
      i = Math.min(displayedText.length, text.length);
    }
    prevTextRef.current = text;
    currentIndexRef.current = i;

    // Fast completion if text is already typed
    if (i >= text.length) {
      setDisplayedText(text);
      return;
    }

    // On mobile, if a substantial portion was already rendered, show full text immediately to avoid layout thrashing and scroll snapping
    if (isMobile && i > 50) {
      setDisplayedText(text);
      currentIndexRef.current = text.length;
      return;
    }

    // Interval: 45ms on mobile to give JS main thread time for KaTeX/DOM without pegging CPU at 100%, 25ms on desktop
    const intervalMs = isMobile ? 45 : 25;

    const timer = setInterval(() => {
      if (i < text.length) {
        const remaining = text.length - i;
        
        // Dynamically scale characters added per step so long paragraphs finish smoothly in ~1.5s - 2s
        let charsToAdd = 2;
        if (remaining > 150) {
          charsToAdd = isMobile ? 16 : 12;
        } else if (remaining > 60) {
          charsToAdd = isMobile ? 10 : 7;
        } else if (remaining > 20) {
          charsToAdd = isMobile ? 6 : 4;
        } else {
          charsToAdd = isMobile ? 3 : 2;
        }

        i = Math.min(i + charsToAdd, text.length);
        currentIndexRef.current = i;
        setDisplayedText(text.slice(0, i));

        if (onProgressRef.current) {
          onProgressRef.current();
        }
      } else {
        clearInterval(timer);
      }
    }, intervalMs);

    return () => clearInterval(timer);
  }, [text]);

  const isTyping = displayedText.length < text.length;
  const formattedContent = TextFormattingService.formatForBoard(displayedText, isTyping);

  return {
    displayedText,
    formattedContent,
    isTyping
  };
};
