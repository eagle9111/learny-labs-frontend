'use client';

import { useEffect, useRef, useState } from 'react';

export interface UseKeyboardAvoidanceResult {
  containerRef: React.RefObject<HTMLDivElement | null>;
  isKeyboardOpen: boolean;
  viewportHeight: number;
  keyboardOffset: number;
}

/**
 * Custom hook that monitors `window.visualViewport` to manage mobile virtual keyboard
 * presence on iOS Safari and Android Chrome without inline JSX styling.
 */
export const useKeyboardAvoidance = (isOpen: boolean): UseKeyboardAvoidanceResult => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isKeyboardOpen, setIsKeyboardOpen] = useState<boolean>(false);
  const [viewportHeight, setViewportHeight] = useState<number>(0);
  const [keyboardOffset, setKeyboardOffset] = useState<number>(0);

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;

    const handleResize = () => {
      const visualViewport = window.visualViewport;
      const windowHeight = window.innerHeight;

      if (!visualViewport) {
        setViewportHeight(windowHeight);
        setKeyboardOffset(0);
        setIsKeyboardOpen(false);
        return;
      }

      const currentHeight = Math.round(visualViewport.height);
      const currentOffset = Math.max(0, Math.round(windowHeight - currentHeight));
      const hasKeyboard = currentOffset > 120; // Standard mobile keyboard is > 150px

      setViewportHeight(currentHeight);
      setKeyboardOffset(currentOffset);
      setIsKeyboardOpen(hasKeyboard);

      if (containerRef.current) {
        containerRef.current.style.setProperty('--viewport-height', `${currentHeight}px`);
        containerRef.current.style.setProperty('--keyboard-offset', `${currentOffset}px`);
        containerRef.current.setAttribute('data-keyboard-open', hasKeyboard ? 'true' : 'false');
      }
    };

    // Initialize immediate values
    handleResize();

    const visualViewport = window.visualViewport;
    if (visualViewport) {
      visualViewport.addEventListener('resize', handleResize);
      visualViewport.addEventListener('scroll', handleResize);
    }
    window.addEventListener('resize', handleResize);

    return () => {
      if (visualViewport) {
        visualViewport.removeEventListener('resize', handleResize);
        visualViewport.removeEventListener('scroll', handleResize);
      }
      window.removeEventListener('resize', handleResize);
    };
  }, [isOpen]);

  return {
    containerRef,
    isKeyboardOpen,
    viewportHeight,
    keyboardOffset,
  };
};
