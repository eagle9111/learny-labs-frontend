import { useState, useEffect, useRef, useCallback } from 'react';
import { BoardGridItem } from '../interfaces/board-grid.interface';

export const useClassroomDisplay = (gridItems: BoardGridItem[] = []) => {
  const [activeModalItem, setActiveModalItem] = useState<BoardGridItem | null>(null);
  const [orderedItems, setOrderedItems] = useState<BoardGridItem[]>(gridItems);
  const [isUserScrolledUp, setIsUserScrolledUp] = useState<boolean>(false);

  const boardBodyRef = useRef<HTMLDivElement | null>(null);
  const bottomAnchorRef = useRef<HTMLDivElement | null>(null);
  const isUserScrolledUpRef = useRef<boolean>(false);
  const lastAutoScrollTimeRef = useRef<number>(0);

  // Keep ref in sync to avoid stale closures in throttled callbacks
  useEffect(() => {
    isUserScrolledUpRef.current = isUserScrolledUp;
  }, [isUserScrolledUp]);

  const scrollToBottom = useCallback((smooth = true) => {
    const el = boardBodyRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth ? 'smooth' : 'auto'
    });
    setIsUserScrolledUp(false);
    isUserScrolledUpRef.current = false;
  }, []);

  const handleScroll = useCallback(() => {
    const el = boardBodyRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    // If user is more than 80px above the bottom, consider them manually reading history
    const scrolledUp = distanceFromBottom > 80;
    setIsUserScrolledUp(scrolledUp);
    isUserScrolledUpRef.current = scrolledUp;
  }, []);

  // Throttled scroll triggered while AI is writing to follow the bottom cursor
  const handleTypewriterProgress = useCallback(() => {
    if (isUserScrolledUpRef.current) return;
    const now = Date.now();
    if (now - lastAutoScrollTimeRef.current < 160) return;
    lastAutoScrollTimeRef.current = now;

    const el = boardBodyRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: 'smooth'
    });
  }, []);

  useEffect(() => {
    setOrderedItems(gridItems);
    // Auto-scroll when new items arrive if user is not looking at older items
    if (!isUserScrolledUpRef.current) {
      const timer = setTimeout(() => {
        scrollToBottom(true);
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [gridItems, scrollToBottom]);

  const getSpanClass = (span: number, styles: Record<string, string>) => {
    switch (span) {
      case 1: return styles.gridSpan1;
      case 2: return styles.gridSpan2;
      case 3: return styles.gridSpan3;
      case 4: return styles.gridSpan4;
      case 6: return styles.gridSpan6;
      case 8: return styles.gridSpan8;
      case 16: return styles.gridSpan16;
      default: return styles.gridSpan12;
    }
  };

  const isSingleItem = orderedItems.length === 1;
  const isCompact = orderedItems.length >= 4;

  return {
    activeModalItem,
    setActiveModalItem,
    orderedItems,
    isSingleItem,
    isCompact,
    getSpanClass,
    boardBodyRef,
    bottomAnchorRef,
    isUserScrolledUp,
    scrollToBottom,
    handleScroll,
    handleTypewriterProgress
  };
};
