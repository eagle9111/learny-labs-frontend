import { BoardGridItem, BoardContentType, BoardPriority } from '../interfaces/board-grid.interface';

export class BoardGridService {
  public isLegacyPlaceholderChart(item: Pick<BoardGridItem, 'contentType' | 'content'>): boolean {
    if (item.contentType !== 'json_chart') return false;
    try {
      const chart: unknown = JSON.parse(item.content);
      if (!chart || typeof chart !== 'object' || Array.isArray(chart)) return false;
      const data = chart as Record<string, unknown>;
      if (Object.keys(data).length !== 2 || data.type !== 'bar' || !Array.isArray(data.data) || data.data.length !== 1) return false;
      const point: unknown = data.data[0];
      return !!point && typeof point === 'object' && !Array.isArray(point) && Object.keys(point).length === 2 &&
        'name' in point && point.name === 'Sample' && 'value' in point && point.value === 100;
    } catch {
      return false;
    }
  }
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
   * Adds a new item to the board grid, preventing duplicates, and recalibrates all item spans
   */
  public withContentMetadata<T extends Omit<BoardGridItem, 'gridSpan'>>(item: T): T {
    if (item.title || !['simulation', 'code_node'].includes(item.contentType)) return item;
    try {
      const data: unknown = JSON.parse(item.content);
      if (data && typeof data === 'object' && 'title' in data && typeof data.title === 'string') {
        return {...item, title: data.title, description: 'description' in data && typeof data.description === 'string' ? data.description : item.description};
      }
    } catch { /* The renderer handles malformed content visibly. */ }
    return item;
  }

  public addItemWithEviction(
    currentItems: BoardGridItem[],
    newItem: Omit<BoardGridItem, 'gridSpan'>,
    screenWidth: number
  ): BoardGridItem[] {
    if (this.isLegacyPlaceholderChart(newItem)) return currentItems;
    newItem = this.withContentMetadata(newItem);
    const defaultSpan = screenWidth < 1024 ? 16 : 8;
    const fullNewItem: BoardGridItem = {
      ...newItem,
      gridSpan: defaultSpan
    };

    // Helper to extract image URL from markdown or direct string
    const extractImageUrl = (content: string): string | null => {
      if (!content) return null;
      const mdMatch = content.match(/!\[.*?\]\((https?:\/\/[^\s)]+)\)/i);
      if (mdMatch) return mdMatch[1].trim();
      const directMatch = content.match(/https?:\/\/[^\s)]+\.(?:png|jpg|jpeg|gif|webp|svg)[^\s)]*/i);
      return directMatch ? directMatch[0].trim() : null;
    };

    const newImgUrl = extractImageUrl(newItem.content);

    const isImageItem = (item: { contentType?: string; content?: string }): boolean => {
      if (!item) return false;
      const c = (item.content || '').trim();
      return (
        item.contentType === 'image' ||
        /^\/(?:api\/v1\/|images\/|documents\/)/i.test(c) ||
        /^https?:\/\/[^\s)]+(\.(png|jpg|jpeg|webp|gif|svg|avif)|\/(images|uploads|documents)\/)/i.test(c)
      );
    };

    const cleanUrl = (url: string | null): string => {
      if (!url) return '';
      return url.split('?')[0].trim().toLowerCase();
    };

    // 1. Check if an item with the exact same ID already exists -> update in-place
    const existingIndexById = currentItems.findIndex(item => item.id === newItem.id);
    if (existingIndexById !== -1) {
      const updatedList = [...currentItems];
      updatedList[existingIndexById] = {
        ...updatedList[existingIndexById],
        ...fullNewItem,
        gridSpan: updatedList[existingIndexById].gridSpan || defaultSpan
      };
      return this.recalibrateGridSpans(updatedList, screenWidth);
    }

    // 2. If the new item is an image, replace any prior visible image card on the board
    // A student board should feature at most ONE visual reference image card at a time (e.g. question/document page)
    if (isImageItem(newItem)) {
      const existingImageIdx = currentItems.findIndex(isImageItem);
      if (existingImageIdx !== -1) {
        const updatedList = [...currentItems];
        updatedList[existingImageIdx] = {
          ...updatedList[existingImageIdx],
          ...fullNewItem,
          id: fullNewItem.id,
          gridSpan: updatedList[existingImageIdx].gridSpan || defaultSpan
        };
        return this.recalibrateGridSpans(updatedList, screenWidth);
      }
    }

    // 3. Check for matching image URLs (ignoring dynamic presigned query signatures)
    if (newImgUrl) {
      const cleanedNewImg = cleanUrl(newImgUrl);
      const existingImageIndex = currentItems.findIndex(item => {
        const itemImgUrl = extractImageUrl(item.content);
        return itemImgUrl && cleanUrl(itemImgUrl) === cleanedNewImg;
      });
      if (existingImageIndex !== -1) {
        const updatedList = [...currentItems];
        updatedList[existingImageIndex] = {
          ...updatedList[existingImageIndex],
          ...fullNewItem,
          id: fullNewItem.id,
          gridSpan: updatedList[existingImageIndex].gridSpan || defaultSpan
        };
        return this.recalibrateGridSpans(updatedList, screenWidth);
      }
    }

    // 4. Check for identical text/markdown content (ignoring presigned tokens)
    const normalizeContent = (s: string): string => {
      return s.replace(/\?[^)\s"]*/g, '').trim();
    };

    const existingContentIndex = currentItems.findIndex(
      item => normalizeContent(item.content) === normalizeContent(newItem.content)
    );
    if (existingContentIndex !== -1) {
      return currentItems;
    }

    // 5. Check for matching titles with identical content types
    if (newItem.title && newItem.title.trim()) {
      const existingTitleIndex = currentItems.findIndex(
        item =>
          item.contentType === newItem.contentType &&
          item.title &&
          item.title.trim().toLowerCase() === newItem.title!.trim().toLowerCase()
      );
      if (existingTitleIndex !== -1) {
        const updatedList = [...currentItems];
        updatedList[existingTitleIndex] = {
          ...updatedList[existingTitleIndex],
          ...fullNewItem,
          id: fullNewItem.id,
          gridSpan: updatedList[existingTitleIndex].gridSpan || defaultSpan
        };
        return this.recalibrateGridSpans(updatedList, screenWidth);
      }
    }

    const updatedList = [...currentItems, fullNewItem];
    return this.recalibrateGridSpans(updatedList, screenWidth);
  }
}

export const boardGridService = new BoardGridService();
