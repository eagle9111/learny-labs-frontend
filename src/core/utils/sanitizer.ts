/**
 * Input sanitization and validation utility to prevent XSS and malformed input.
 */

export interface ValidationResult {
  isValid: boolean;
  error?: string;
  cleanedText: string;
}

export const validateSafeText = (
  text: string | null | undefined,
  fieldName: string = 'Field',
  maxLength: number = 100
): ValidationResult => {
  if (!text) {
    return {
      isValid: false,
      error: `${fieldName} cannot be empty.`,
      cleanedText: '',
    };
  }

  const cleaned = text.trim();

  if (cleaned.length === 0) {
    return {
      isValid: false,
      error: `${fieldName} cannot be empty or whitespace only.`,
      cleanedText: '',
    };
  }

  if (cleaned.length > maxLength) {
    return {
      isValid: false,
      error: `${fieldName} cannot exceed ${maxLength} characters.`,
      cleanedText: cleaned,
    };
  }

  // Check for XSS or script injection patterns
  const dangerousPattern = /<\s*script|javascript\s*:|data\s*:\s*text\/html|<[^>]+>/i;
  if (dangerousPattern.test(cleaned)) {
    return {
      isValid: false,
      error: `${fieldName} contains invalid or prohibited characters.`,
      cleanedText: cleaned,
    };
  }

  return {
    isValid: true,
    cleanedText: cleaned,
  };
};

/**
 * Defensive sanitizer for dynamic SVG markup to prevent XSS.
 * Strips script tags, foreignObject elements, event handlers (onload, onerror),
 * and dangerous protocols (javascript:, data:text/html).
 */
export const sanitizeSvg = (svgContent: string): string => {
  if (!svgContent || typeof svgContent !== 'string') return '';

  if (typeof window === 'undefined') {
    return svgContent
      .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
      .replace(/<foreignobject[\s\S]*?>[\s\S]*?<\/foreignobject>/gi, '')
      .replace(/on\w+\s*=\s*(['"]).*?\1/gi, '')
      .replace(/(href|xlink:href)\s*=\s*(['"])javascript:.*?\2/gi, '');
  }

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgContent, 'image/svg+xml');
    const errorNode = doc.querySelector('parsererror');
    if (errorNode) {
      return '';
    }

    // Remove dangerous executable or embedding elements
    const dangerousTags = ['script', 'foreignobject', 'iframe', 'object', 'embed'];
    dangerousTags.forEach((tag) => {
      const elements = doc.querySelectorAll(tag);
      elements.forEach((el) => el.parentNode?.removeChild(el));
    });

    // Strip dangerous inline attributes across all elements
    const allElements = doc.querySelectorAll('*');
    allElements.forEach((el) => {
      Array.from(el.attributes).forEach((attr) => {
        const name = attr.name.toLowerCase();
        const value = attr.value.toLowerCase().replace(/\s+/g, '');
        if (
          name.startsWith('on') ||
          value.startsWith('javascript:') ||
          value.startsWith('data:text/html')
        ) {
          el.removeAttribute(attr.name);
        }
      });
    });

    return new XMLSerializer().serializeToString(doc.documentElement);
  } catch {
    return '';
  }
};
