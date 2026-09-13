'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

interface UseTypewriterOptions {
  text: string;
  speed?: number;
  delay?: number;
  triggerInView?: boolean;
  enabled?: boolean;
  onComplete?: () => void;
}

interface UseTypewriterReturn {
  displayedText: string;
  isTyping: boolean;
  isComplete: boolean;
  containerRef: React.RefObject<HTMLSpanElement | null>;
}

export const useTypewriter = ({
  text,
  speed = 8,
  delay = 0,
  triggerInView = true,
  enabled = true,
  onComplete,
}: UseTypewriterOptions): UseTypewriterReturn => {
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const startedRef = useRef(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const clearTimers = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startTyping = useCallback(() => {
    if (startedRef.current || !enabled) return;
    startedRef.current = true;

    clearTimers();

    timeoutRef.current = setTimeout(() => {
      setIsTyping(true);
      let charIndex = 0;

      intervalRef.current = setInterval(() => {
        charIndex += 1;
        setDisplayedText(text.slice(0, charIndex));

        if (charIndex >= text.length) {
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
          setIsTyping(false);
          setIsComplete(true);
          onCompleteRef.current?.();
        }
      }, speed);
    }, delay);
  }, [enabled, text, speed, delay, clearTimers]);

  useEffect(() => {
    if (!enabled) return;

    if (!triggerInView) {
      startTyping();
      return;
    }

    const node = containerRef.current;
    if (!node) return;

    // Check if element is already within viewport on mount
    const rect = node.getBoundingClientRect();
    const windowHeight = window.innerHeight || document.documentElement.clientHeight;
    const isAlreadyInViewport = rect.top < windowHeight && rect.bottom > 0;

    if (isAlreadyInViewport) {
      startTyping();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            startTyping();
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0, rootMargin: '0px 0px 50px 0px' }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      clearTimers();
    };
  }, [enabled, triggerInView, startTyping, clearTimers]);

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [clearTimers]);

  return {
    displayedText,
    isTyping,
    isComplete,
    containerRef,
  };
};
