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

    if (contentType === 'drawing' || contentType === 'graph' || contentType === 'image') {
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

    let itemsCopy = [...currentItems];
    let totalUsedSpan = itemsCopy.reduce((sum, item) => sum + item.gridSpan, 0);

    // Evict lowest priority and oldest items until new item fits within maxCapacity
    while (totalUsedSpan + span > maxCapacity && itemsCopy.length > 0) {
      // Sort items by priority ascending (lowest weight first), then timestamp ascending (oldest first)
      itemsCopy.sort((a, b) => {
        const weightA = PRIORITY_WEIGHTS[a.priority] || 2;
        const weightB = PRIORITY_WEIGHTS[b.priority] || 2;

        if (weightA !== weightB) {
          return weightA - weightB; // Lowest priority evicted first
        }

        // If priority is equal, evict oldest timestamp first (LRU)
        return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
      });

      // Remove the candidate item
      const evicted = itemsCopy.shift();
      if (evicted) {
        totalUsedSpan -= evicted.gridSpan;
      }
    }

    return [...itemsCopy, fullNewItem];
  }
}

export const boardGridService = new BoardGridService();
