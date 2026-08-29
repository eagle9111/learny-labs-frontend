/**
 * Utility to extract the active Socratic question or check prompt
 * from the latest AI tutor spoken transcript.
 */
export function extractActiveQuestion(rawText: string | null | undefined): string | null {
  if (!rawText) return null;

  // Clean raw markdown, tags, and excessive spaces
  let text = rawText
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
    return text.length > 5 ? text : null;
  }

  const cleanSentences = sentenceMatches
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  // Find sentences ending with a question mark '?'
  const questionSentences = cleanSentences.filter((s) => s.endsWith('?'));

  if (questionSentences.length > 0) {
    // If multiple question sentences exist, return the last one (the direct active inquiry)
    return questionSentences[questionSentences.length - 1];
  }

  // If no explicit '?' but the tutor provided a short instructional prompt, use the last sentence
  const lastSentence = cleanSentences[cleanSentences.length - 1];
  if (lastSentence && lastSentence.length > 8) {
    return lastSentence;
  }

  return text.length > 8 ? text : null;
}
