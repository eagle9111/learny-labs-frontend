export const MAX_TOTAL_SIZE_MB = 100;
export const MAX_TOTAL_SIZE_BYTES = MAX_TOTAL_SIZE_MB * 1024 * 1024;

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
    types: ['application/pdf', 'application/json', 'text/markdown','application/csv','text/plain', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    maxSizeMB: 10,
    maxSizeBytes: 10 * 1024 * 1024,
  },
  audio: {
    types: ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg'],
    maxSizeMB: 10,
    maxSizeBytes: 10 * 1024 * 1024,
  },
  video: {
    types: ['video/mp4', 'video/webm'],
    maxSizeMB: 50,
    maxSizeBytes: 50 * 1024 * 1024,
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
    return `File "${file.name}" has an unsupported type. Allowed types are images, documents (PDF/TXT/DOCX), audio, and video.`;
  }

  if (file.size > matchedRules.maxSizeBytes) {
    const categoryName = matchedCategory.charAt(0).toUpperCase() + matchedCategory.slice(1);
    return `${categoryName} "${file.name}" exceeds the maximum allowed size of ${matchedRules.maxSizeMB}MB.`;
  }
  
  return null; // Valid
};
