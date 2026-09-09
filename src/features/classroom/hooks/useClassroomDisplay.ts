import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { BoardGridItem } from '../interfaces/board-grid.interface';

const isValidBoardItem = (item: BoardGridItem): boolean => {
  if (!item) return false;
  if (!item.content || typeof item.content !== 'string') return false;
  const trimmed = item.content.trim().toLowerCase();
  if (
    !trimmed ||
    trimmed === 'null' ||
    trimmed === 'undefined' ||
    trimmed === 'none' ||
    trimmed === '{}' ||
    trimmed === '[]' ||
    trimmed === '""' ||
    trimmed === "''"
  ) {
    return false;
  }
  return true;
};

export const useClassroomDisplay = (gridItems: BoardGridItem[] = []) => {
  const [activeModalItem, setActiveModalItem] = useState<BoardGridItem | null>(null);
  const [failedItemIds, setFailedItemIds] = useState<Set<string>>(new Set());
  const [isUserScrolledDown, setIsUserScrolledDown] = useState<boolean>(false);

  const boardBodyRef = useRef<HTMLDivElement | null>(null);
  const bottomAnchorRef = useRef<HTMLDivElement | null>(null);
  const isUserScrolledDownRef = useRef<boolean>(false);
  const lastAutoScrollTimeRef = useRef<number>(0);

  const isUserTouchingRef = useRef<boolean>(false);
  const touchReleaseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevItemsCountRef = useRef<number>(0);
  const prevLastItemIdRef = useRef<string | null>(null);

  // Track active touch gestures on the board to avoid fighting user scrolls
  useEffect(() => {
    const el = boardBodyRef.current;
    if (!el) return;

    const onTouchStart = () => {
      isUserTouchingRef.current = true;
      if (touchReleaseTimerRef.current) {
        clearTimeout(touchReleaseTimerRef.current);
        touchReleaseTimerRef.current = null;
      }
    };

    const onTouchEnd = () => {
      // Keep touching flag true briefly after touch ends to preserve inertial momentum
      if (touchReleaseTimerRef.current) clearTimeout(touchReleaseTimerRef.current);
      touchReleaseTimerRef.current = setTimeout(() => {
        isUserTouchingRef.current = false;
      }, 450);
    };

    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    el.addEventListener('touchcancel', onTouchEnd, { passive: true });

    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
      if (touchReleaseTimerRef.current) clearTimeout(touchReleaseTimerRef.current);
    };
  }, []);

  const markItemFailed = useCallback((itemId: string) => {
    setFailedItemIds((prev) => {
      if (prev.has(itemId)) return prev;
      const next = new Set(prev);
      next.add(itemId);
      return next;
    });
  }, []);

  const orderedItems = useMemo(() => {
    const valid = (gridItems || []).filter(
      (item) => isValidBoardItem(item) && !failedItemIds.has(item.id)
    );
    if (valid.length <= 1) return valid;

    // The active focused item (the latest educational concept/simulation being discussed)
    // ALWAYS stays on TOP on mobile and from the top on desktop.
    // Older cards follow underneath as reference notes.
    const focusedItem = valid[valid.length - 1];
    const previousItems = valid.slice(0, valid.length - 1);
    return [focusedItem, ...previousItems];
  }, [gridItems, failedItemIds]);

  // Keep ref in sync to avoid stale closures in throttled callbacks
  useEffect(() => {
    isUserScrolledDownRef.current = isUserScrolledDown;
  }, [isUserScrolledDown]);

  const scrollToTop = useCallback((smooth = true) => {
    const el = boardBodyRef.current;
    if (!el) return;
    el.scrollTo({
      top: 0,
      behavior: smooth ? 'smooth' : 'auto'
    });
    setIsUserScrolledDown(false);
    isUserScrolledDownRef.current = false;
  }, []);

  const handleScroll = useCallback(() => {
    const el = boardBodyRef.current;
    if (!el) return;
    // If user scrolled down more than 90px away from the top, they are reading older reference notes
    const scrolledDown = el.scrollTop > 90;
    setIsUserScrolledDown(scrolledDown);
    isUserScrolledDownRef.current = scrolledDown;
  }, []);

  // Do not auto-scroll during typewriter typing ("i dont want auto controll things")
  const handleTypewriterProgress = useCallback(() => {}, []);

  useEffect(() => {
    const focusedItem = orderedItems[0];
    const isFirstLoad = prevItemsCountRef.current === 0 && orderedItems.length > 0;
    const isNewItemAdded =
      orderedItems.length > prevItemsCountRef.current ||
      (Boolean(focusedItem) && focusedItem.id !== prevLastItemIdRef.current);

    prevItemsCountRef.current = orderedItems.length;
    prevLastItemIdRef.current = focusedItem ? focusedItem.id : null;

    // When an item is loaded or new focused item is introduced, ensure view is at the top on the active item
    if ((isFirstLoad || isNewItemAdded) && !isUserTouchingRef.current) {
      const timer = setTimeout(() => {
        scrollToTop(true);
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [orderedItems, scrollToTop]);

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
    isUserScrolledDown,
    scrollToTop,
    handleScroll,
    handleTypewriterProgress,
    markItemFailed
  };
};
