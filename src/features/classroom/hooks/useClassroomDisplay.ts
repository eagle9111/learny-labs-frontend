import { useState, useEffect } from 'react';
import { BoardGridItem } from '../interfaces/board-grid.interface';
import { useCanvasDrag } from './useCanvasDrag';

export const useClassroomDisplay = (gridItems: BoardGridItem[] = []) => {
  const [activeModalItem, setActiveModalItem] = useState<BoardGridItem | null>(null);
  const [orderedItems, setOrderedItems] = useState<BoardGridItem[]>(gridItems);
  const dragControls = useCanvasDrag();

  useEffect(() => {
    setOrderedItems(gridItems);
  }, [gridItems]);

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
    ...dragControls
  };
};
