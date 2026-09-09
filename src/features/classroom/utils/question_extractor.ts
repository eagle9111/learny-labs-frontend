/**
 * Utility to extract the active Socratic question or check prompt
 * from the latest AI tutor spoken transcript or question tag.
 */
export function extractActiveQuestion(rawText: string | null | undefined): string | null {
  if (!rawText) return null;

  // 1. Direct explicit <question>...</question> tag extraction from model
  const tagMatch = rawText.match(/<\s*question\b[^>]*>(.*?)(?:<\/\s*question\s*>|$)/i);
  if (tagMatch && tagMatch[1]) {
    const extractedTag = cleanQuestionSentence(tagMatch[1]);
    if (extractedTag && extractedTag.length > 3) {
      return extractedTag;
    }
  }

  // Clean raw markdown, tags, and excessive spaces
  let text = rawText
    .replace(/<\/?\s*question\b[^>]*>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/\[SYSTEM[^\]]*\]/gi, '')
    .replace(/\[SESSION_[^\]]*\]/gi, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`([^`]+)`/g, '$1')
    .trim();

  if (!text) return null;

  // Split into sentences while preserving question marks and punctuation
  // Matches sentences ending with ?, !, or .
  const sentenceMatches = text.match(/[^.!?\n]+[.!?]?/g);
  if (!sentenceMatches || sentenceMatches.length === 0) {
    const cleaned = cleanQuestionSentence(text);
    return cleaned && cleaned.length > 5 ? cleaned : null;
  }

  const cleanSentences = sentenceMatches
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  // Find sentences ending with a question mark '?'
  const questionSentences = cleanSentences.filter((s) => s.endsWith('?'));

  if (questionSentences.length > 0) {
    // If multiple question sentences exist, return the last one (the direct active inquiry)
    return cleanQuestionSentence(questionSentences[questionSentences.length - 1]);
  }

  // If no explicit '?' but the tutor provided a short instructional prompt, use the last sentence
  const lastSentence = cleanSentences[cleanSentences.length - 1];
  if (lastSentence && lastSentence.length > 8) {
    return cleanQuestionSentence(lastSentence);
  }

  return cleanQuestionSentence(text);
}

/**
 * Defensive sanitizer to clean leading commas/punctuation and format cleanly
 */
function cleanQuestionSentence(str: string): string | null {
  if (!str) return null;
  let cleaned = str
    .replace(/^[,\s;:\-_—]+/, '') // Strip leading commas, spaces, dashes (e.g. ", do you think...")
    .replace(/^["'`]+|["'`]+$/g, '') // Strip wrapping quotes
    .trim();

  if (!cleaned) return null;

  // Capitalize first character if lowercase letter
  if (/^[a-z]/.test(cleaned)) {
    cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }

  return cleaned.length > 3 ? cleaned : null;
}
