import { useState, useEffect, useCallback } from 'react';
import { BoardGridItem, BoardContentType, BoardPriority } from '../interfaces/board-grid.interface';
import { boardGridService } from '../services/board_grid.service';

export const useBoardGrid = () => {
  const [gridItems, setGridItems] = useState<BoardGridItem[]>([]);
  const [screenWidth, setScreenWidth] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );

  // Monitor window resize to handle dynamic screen grid capacities
  useEffect(() => {
    const handleResize = () => {
      setScreenWidth(window.innerWidth);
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
    height?: string
  ) => {
    if (!content || !content.trim()) return;

    setGridItems((prevItems) => {
      const newItem: Omit<BoardGridItem, 'gridSpan'> = {
        id: `grid-item-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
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
    setGridItems((prevItems) => prevItems.filter(item => item.id !== id));
  }, []);

  const maxCapacity = boardGridService.getMaxGridCapacity(screenWidth);

  return {
    gridItems,
    addBoardItem,
    removeBoardItem,
    clearBoard,
    screenWidth,
    maxCapacity
  };
};
