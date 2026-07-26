export class SearchService {
  /**
   * Filters an array of objects based on a search query.
   *
   * @param items The array of items to search through.
   * @param query The search string.
   * @param fields The keys of the object to search within.
   * @returns The filtered array.
   */
  static filterItems<T>(items: T[], query: string, fields: string[]): T[] {
    if (!query || query.trim() === '') return items;

    const lowerQuery = query.toLowerCase().trim();

    return items.filter(item => {
      return fields.some(field => {
        const value = field.split('.').reduce((obj: unknown, key: string) => {
          if (obj && typeof obj === 'object' && key in obj) {
            return (obj as Record<string, unknown>)[key];
          }
          return undefined;
        }, item);
        
        if (value === null || value === undefined) return false;
        
        // Convert to string and search
        return String(value).toLowerCase().includes(lowerQuery);
      });
    });
  }
}
