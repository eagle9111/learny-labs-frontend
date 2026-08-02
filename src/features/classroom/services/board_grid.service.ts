import { BoardGridItem, BoardContentType, BoardPriority } from '../interfaces/board-grid.interface';

export class BoardGridService {
  /**
   * Calculates maximum grid capacity based on screen width:
   * - Ultra-wide (>= 1600px): 16 grid units
   * - Desktop (>= 1024px): 12 grid units
   * - Tablet (>= 640px): 8 grid units
   * - Mobile (< 640px): 4 grid units
   */
  public getMaxGridCapacity(screenWidth: number): number {
    if (screenWidth >= 1600) {
      return 16;
    } else if (screenWidth >= 1024) {
      return 12;
    } else if (screenWidth >= 640) {
      return 8;
    }
    return 4;
  }

  /**
   * Smart Lego Algorithm: Re-computes grid spans for ALL active items
   * so they fill 100% of the board rows dynamically before scrolling.
   */
  public recalibrateGridSpans(items: BoardGridItem[], screenWidth: number): BoardGridItem[] {
    if (!items || items.length === 0) return [];

    const maxCapacity = this.getMaxGridCapacity(screenWidth);
    const count = items.length;

    // Mobile fallback: All items take full width
    if (maxCapacity <= 4) {
      return items.map((item) => ({ ...item, gridSpan: maxCapacity }));
    }

    // 1 Item: Fills 100% of the board width
    if (count === 1) {
      return items.map((item) => ({ ...item, gridSpan: maxCapacity }));
    }

    // 2 Items: Split row 50% / 50% (e.g. 6 & 6 on 12-col grid)
    if (count === 2) {
      const span = maxCapacity / 2;
      return items.map((item) => ({ ...item, gridSpan: span }));
    }

    // 3 Items: Split row 33% / 33% / 33% (e.g. 4 & 4 & 4 on 12-col grid)
    if (count === 3) {
      const span = Math.floor(maxCapacity / 3);
      return items.map((item) => ({ ...item, gridSpan: span }));
    }

    // 4 Items: 2x2 grid (e.g. 6 & 6 on top row, 6 & 6 on bottom row)
    if (count === 4) {
      const span = maxCapacity / 2;
      return items.map((item) => ({ ...item, gridSpan: span }));
    }

    // 5+ Items: Content-aware smart lego algorithm
    return items.map((item) => {
      const isVisual = [
        'drawing',
        'graph',
        'image',
        'mermaid_diagram',
        'json_table',
        'json_chart'
      ].includes(item.contentType);

      let span = maxCapacity / 3; // default 4 on 12-col grid

      if (isVisual) {
        span = maxCapacity / 2; // 6 on 12-col grid
      } else if (item.content.length > 200) {
        span = maxCapacity / 2;
      }

      return {
        ...item,
        gridSpan: Math.min(Math.max(2, Math.round(span)), maxCapacity)
      };
    });
  }

  /**
   * Adds a new item to the board grid and recalibrates all item spans
   */
  public addItemWithEviction(
    currentItems: BoardGridItem[],
    newItem: Omit<BoardGridItem, 'gridSpan'>,
    screenWidth: number
  ): BoardGridItem[] {
    const fullNewItem: BoardGridItem = {
      ...newItem,
      gridSpan: 4
    };

    const updatedList = [...currentItems, fullNewItem];
    return this.recalibrateGridSpans(updatedList, screenWidth);
  }
}

export const boardGridService = new BoardGridService();
