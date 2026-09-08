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
    if (screenWidth >= 1024) {
      return 16;
    } else if (screenWidth >= 640) {
      return 8;
    }
    return 4;
  }

  /**
   * Smart Lego Algorithm: Re-computes grid spans for ALL active items
   * so they fill 100% of the board rows dynamically before scrolling.
   */
  /**
   * Recalibrate Grid Spans: All active educational cards take full width
   * of the whiteboard canvas for maximal legibility on desktop, tablet, and mobile.
   */
  public recalibrateGridSpans(items: BoardGridItem[], screenWidth: number): BoardGridItem[] {
    if (!items || items.length === 0) return [];

    // On mobile and tablet screens (< 1024px), all cards take 100% of the board width (16 grid units)
    if (screenWidth < 1024) {
      return items.map((item) => ({
        ...item,
        gridSpan: 16
      }));
    }

    // On desktop (>= 1024px):
    return items.map((item, index) => {
      let span = 16;
      
      // On desktop, we want a side-by-side layout for multiple items
      if (items.length > 1) {
        // Default to half-width (8 columns) for a 2-column layout
        span = 8;
        
        // If there's an odd number of items, make the very last (newest) item full-width
        if (items.length % 2 !== 0 && index === items.length - 1) {
          span = 16;
        }
      }

      return {
        ...item,
        gridSpan: span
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
    const defaultSpan = screenWidth < 1024 ? 16 : 8;
    const fullNewItem: BoardGridItem = {
      ...newItem,
      gridSpan: defaultSpan
    };

    const updatedList = [...currentItems, fullNewItem];
    return this.recalibrateGridSpans(updatedList, screenWidth);
  }
}

export const boardGridService = new BoardGridService();
