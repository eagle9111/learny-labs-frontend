'use client';

import { useState, useCallback, useEffect } from 'react';

export const useSectionTypingSequence = (fallbackMs = 6500) => {
  const [isTitleComplete, setIsTitleComplete] = useState(false);
  const [isSubtitleComplete, setIsSubtitleComplete] = useState(false);

  const handleTitleComplete = useCallback(() => {
    setIsTitleComplete(true);
  }, []);

  const handleSubtitleComplete = useCallback(() => {
    setIsSubtitleComplete(true);
  }, []);

  // Safety fallback ensures interactive elements always reveal even if user jumps/scrolls rapidly
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsTitleComplete(true);
      setIsSubtitleComplete(true);
    }, fallbackMs);

    return () => clearTimeout(timer);
  }, [fallbackMs]);

  return {
    isTitleComplete,
    isSubtitleComplete,
    handleTitleComplete,
    handleSubtitleComplete,
  };
};
