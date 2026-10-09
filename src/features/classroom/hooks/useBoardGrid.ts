import { useState, useEffect, useCallback } from 'react';
import { BoardGridItem, BoardContentType, BoardPriority } from '../interfaces/board-grid.interface';
import { boardGridService } from '../services/board_grid.service';

export const useBoardGrid = () => {
  const [gridItems, setGridItems] = useState<BoardGridItem[]>([]);
  const [screenWidth, setScreenWidth] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );

  // Monitor window resize to handle dynamic screen grid capacities & recalibrate spans
  useEffect(() => {
    let lastWidth = typeof window !== 'undefined' ? window.innerWidth : 1024;
    const handleResize = () => {
      const currentWidth = window.innerWidth;
      // Only recalibrate spans when horizontal width actually changes (ignore mobile address-bar vertical collapse/expand)
      if (currentWidth !== lastWidth) {
        lastWidth = currentWidth;
        setScreenWidth(currentWidth);
        setGridItems((prevItems) => boardGridService.recalibrateGridSpans(prevItems, currentWidth));
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const addBoardItem = useCallback((
    content: string,
    contentType: BoardContentType = 'text',
    priority: BoardPriority = 'medium',
    title?: string,
    description?: string,
    width?: string,
    height?: string,
    id?: string
  ) => {
    if (!content || typeof content !== 'string') return;
    const cleanContent = content.trim();
    if (
      !cleanContent ||
      cleanContent.toLowerCase() === 'null' ||
      cleanContent.toLowerCase() === 'undefined' ||
      cleanContent.toLowerCase() === 'none' ||
      cleanContent === '{}' ||
      cleanContent === '[]'
    ) {
      return;
    }

    setGridItems((prevItems) => {
      const itemId = id || `grid-item-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
      const newItem: Omit<BoardGridItem, 'gridSpan'> = {
        id: itemId,
        content: content.trim(),
        contentType,
        priority,
        timestamp: new Date().toISOString(),
        title,
        description,
        width,
        height
      };

      return boardGridService.addItemWithEviction(prevItems, newItem, window.innerWidth);
    });
  }, []);

  const clearBoard = useCallback(() => {
    setGridItems([]);
  }, []);

  const removeBoardItem = useCallback((id: string) => {
    setGridItems((prevItems) => {
      const filtered = prevItems.filter(item => item.id !== id);
      return boardGridService.recalibrateGridSpans(filtered, window.innerWidth);
    });
  }, []);

  const updateBoardItem = useCallback((id: string, newContent: string) => {
    setGridItems((prevItems) => {
      return prevItems.map(item => item.id === id ? { ...item, content: newContent } : item);
    });
  }, []);

  const maxCapacity = boardGridService.getMaxGridCapacity(screenWidth);

  return {
    gridItems,
    addBoardItem,
    removeBoardItem,
    updateBoardItem,
    clearBoard,
    screenWidth,
    maxCapacity
  };
};
