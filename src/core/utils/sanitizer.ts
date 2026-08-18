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
