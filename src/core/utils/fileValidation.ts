export const MAX_TOTAL_SIZE_MB = 50;
export const MAX_TOTAL_SIZE_BYTES = MAX_TOTAL_SIZE_MB * 1024 * 1024;
export const MAX_DOCUMENT_PAGES = 30;
export const MAX_PROJECT_DOCUMENTS = 10;

interface FileValidationRules {
  types: string[];
  maxSizeMB: number;
  maxSizeBytes: number;
}

export const ALLOWED_TYPES: Record<string, FileValidationRules> = {
  image: {
    types: ['image/png', 'image/jpeg', 'image/jpg'],
    maxSizeMB: 3,
    maxSizeBytes: 3 * 1024 * 1024,
  },
  document: {
    types: ['application/pdf', 'application/json', 'text/markdown', 'text/csv', 'application/csv', 'text/plain', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    maxSizeMB: 10,
    maxSizeBytes: 10 * 1024 * 1024,
  },
};

export const validateFile = (file: File): string | null => {
  let matchedCategory: string | null = null;
  let matchedRules: FileValidationRules | null = null;

  for (const [category, rules] of Object.entries(ALLOWED_TYPES)) {
    if (rules.types.includes(file.type)) {
      matchedCategory = category;
      matchedRules = rules;
      break;
    }
  }

  if (!matchedCategory || !matchedRules) {
    return `File "${file.name}" has an unsupported type. Allowed types are images (PNG/JPG) and documents (PDF/CSV/MD/TXT/DOCX).`;
  }

  if (file.size > matchedRules.maxSizeBytes) {
    const categoryName = matchedCategory.charAt(0).toUpperCase() + matchedCategory.slice(1);
    return `${categoryName} "${file.name}" exceeds the maximum allowed size of ${matchedRules.maxSizeMB}MB.`;
  }
  
  return null; // Valid
};

export const MAX_CHARS_PER_PAGE = 3000;
export const MAX_DOCUMENT_CHARS = MAX_DOCUMENT_PAGES * MAX_CHARS_PER_PAGE;

export const validateDocumentLength = async (file: File): Promise<string | null> => {
  const cleanName = file.name.length > 28 ? `${file.name.substring(0, 25)}...` : file.name;

  if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const text = new TextDecoder('latin1').decode(arrayBuffer);
      
      const countMatches = text.match(/\/Count\s+(\d+)/g);
      let maxPagesFound = 0;
      if (countMatches) {
        for (const match of countMatches) {
          const num = parseInt(match.replace(/[^0-9]/g, ''), 10);
          if (num > maxPagesFound) {
            maxPagesFound = num;
          }
        }
      }
      
      if (maxPagesFound === 0) {
        const pageMatches = text.match(/\/Type\s*\/Page\b/g);
        if (pageMatches) {
          maxPagesFound = pageMatches.length;
        }
      }

      if (maxPagesFound > MAX_DOCUMENT_PAGES) {
        return `"${cleanName}" exceeds the limit of ${MAX_DOCUMENT_PAGES} pages (${maxPagesFound} pages found).`;
      }
    } catch (err) {
      // Fallback to backend validation
    }
    return null;
  }

  // Text-based files
  if (
    ['text/markdown', 'text/csv', 'application/csv', 'text/plain', 'application/json'].includes(file.type) ||
    file.name.toLowerCase().match(/\.(txt|md|csv|json)$/)
  ) {
    try {
      const text = await file.text();
      if (text.length > MAX_DOCUMENT_CHARS) {
        const estPages = Math.floor(text.length / MAX_CHARS_PER_PAGE) + 1;
        return `"${cleanName}" exceeds the length limit. Estimated ${estPages} pages. Max allowed is ${MAX_DOCUMENT_PAGES} pages.`;
      }
    } catch (err) {
      // Fallback to backend validation
    }
    return null;
  }

  // DOCX files will be validated by the backend (which parses the XML)
  return null;
};


