import { BoardGridItem, BoardContentType, BoardPriority } from '../interfaces/board-grid.interface';

const PRIORITY_WEIGHTS: Record<BoardPriority, number> = {
  low: 1,
  medium: 2,
  high: 3
};

export class BoardGridService {
  /**
   * Calculates maximum grid capacity based on screen width
   */
  public getMaxGridCapacity(screenWidth: number): number {
    if (screenWidth >= 1024) {
      return 12; // Desktop: 12 grid columns
    } else if (screenWidth >= 640) {
      return 8;  // Tablet: 8 grid columns
    }
    return 4;    // Mobile: 4 grid columns
  }

  /**
   * Calculates grid span (units) required for an item based on content type & length
   */
  public calculateItemSpan(contentType: BoardContentType, content: string, maxCapacity: number): number {
    let span = 4;

    if (contentType === 'drawing' || contentType === 'graph' || contentType === 'image' || contentType === 'mermaid_diagram') {
      span = 6;
    } else if (contentType === 'formula') {
      span = 4;
    } else {
      span = content.length > 100 ? 6 : 4;
    }

    // Ensure item span never exceeds max capacity of screen
    return Math.min(span, maxCapacity);
  }

  /**
   * Adds a new item to the board grid, running the priority + LRU eviction algorithm
   * to remove the oldest and lowest priority items if capacity is reached.
   */
  public addItemWithEviction(
    currentItems: BoardGridItem[],
    newItem: Omit<BoardGridItem, 'gridSpan'>,
    screenWidth: number
  ): BoardGridItem[] {
    const maxCapacity = this.getMaxGridCapacity(screenWidth);
    const span = this.calculateItemSpan(newItem.contentType, newItem.content, maxCapacity);

    const fullNewItem: BoardGridItem = {
      ...newItem,
      gridSpan: span
    };

    // Per user request, the frontend must render everything and NEVER auto-evict.
    // The AI is responsible for removing items using the 'remove' action when they are no longer needed.
    // We still calculate the gridSpan so the item knows how wide it should be.
    
    return [...currentItems, fullNewItem];
  }
}

export const boardGridService = new BoardGridService();
