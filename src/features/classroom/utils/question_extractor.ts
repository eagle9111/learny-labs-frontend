/**
 * Utility to extract the active Socratic question or check prompt
 * from the latest AI tutor spoken transcript or question tag.
 */
export function extractActiveQuestion(rawText: string | null | undefined): string | null {
  if (!rawText) return null;

  // 1. Direct explicit closed <question>...</question> tag extraction from model
  const tagMatch = rawText.match(/<\s*question\b[^>]*>([\s\S]+?)<\/\s*question\s*>/i);
  if (tagMatch && tagMatch[1]) {
    const extractedTag = cleanQuestionSentence(tagMatch[1]);
    if (extractedTag && extractedTag.length >= 10 && extractedTag.split(/\s+/).length >= 3) {
      return extractedTag;
    }
  }

  // 2. Direct explicit closed <section>...</section> or <topic>...</topic> tag extraction
  const sectionMatch = rawText.match(/<\s*(?:section|topic)\b[^>]*>([\s\S]+?)<\/\s*(?:section|topic)\s*>/i);
  if (sectionMatch && sectionMatch[1]) {
    const sec = cleanQuestionSentence(sectionMatch[1]);
    if (sec && sec.length >= 3) {
      return `Topic: ${sec}`;
    }
  }

  // 3. Direct server-pushed Topic prefix
  if (/^(?:topic|section):\s*/i.test(rawText.trim())) {
    const topicText = rawText.trim().replace(/^(?:topic|section):\s*/i, '');
    const cleaned = cleanQuestionSentence(topicText);
    return cleaned && cleaned.length >= 3 ? `Topic: ${cleaned}` : null;
  }

  // Clean raw markdown, tags, and excessive spaces
  let text = rawText
    .replace(/<\/?\s*(?:question|section|topic)\b[^>]*>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/\[SYSTEM[^\]]*\]/gi, '')
    .replace(/\[SESSION_[^\]]*\]/gi, '')
    .replace(/\[BOARD[\s\S]*?\[\/BOARD\]/gi, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`([^`]+)`/g, '$1')
    .trim();

  if (!text) return null;

  // Split into sentences while preserving question marks and punctuation
  // Matches sentences ending with ?, !, ., or Arabic ؟
  const sentenceMatches = text.match(/[^.!?؟\n]+[.!?؟]?/g);
  if (!sentenceMatches || sentenceMatches.length === 0) {
    return null;
  }

  const cleanSentences = sentenceMatches
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  // Find sentences ending with a question mark '?' or Arabic '؟'
  const questionSentences = cleanSentences.filter((s) => s.endsWith('?') || s.endsWith('؟'));

  if (questionSentences.length > 0) {
    // If multiple question sentences exist, return the last one (the direct active inquiry)
    const lastQ = cleanQuestionSentence(questionSentences[questionSentences.length - 1]);
    if (lastQ && lastQ.length >= 10 && lastQ.split(/\s+/).length >= 3) {
      return lastQ;
    }
  }

  // If no explicit '?' but the tutor provided a substantial instructional prompt sentence
  const lastSentence = cleanSentences[cleanSentences.length - 1];
  if (lastSentence && lastSentence.length >= 20 && lastSentence.split(/\s+/).length >= 4) {
    return cleanQuestionSentence(lastSentence);
  }

  return null;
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

  return cleaned.length >= 3 ? cleaned : null;
}
