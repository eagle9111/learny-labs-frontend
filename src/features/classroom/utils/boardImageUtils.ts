import { formatApiUrl } from '@/core/apis/api_helpers';

/**
 * Extracts and formats image URLs for board display, handling markdown,
 * relative API paths, and absolute URLs.
 */
export const resolveBoardImageUrl = (rawContent: string): string => {
  if (!rawContent) return '';
  const trimmed = rawContent.trim();

  // Match Markdown image syntax: ![alt](url)
  const mdMatch = trimmed.match(/!\[.*?\]\((https?:\/\/[^\s)]+|\/[^\s)]+)\)/);
  if (mdMatch && mdMatch[1]) {
    const url = mdMatch[1];
    return url.startsWith('/') ? formatApiUrl(url) : url;
  }

  // Match standalone URL (absolute or relative)
  const urlMatch = trimmed.match(/(https?:\/\/[^\s'"><]+|\/(?:api\/v1\/|documents\/|images\/|uploads\/)[^\s'"><]+)/i);
  if (urlMatch && urlMatch[1]) {
    const url = urlMatch[1];
    return url.startsWith('/') ? formatApiUrl(url) : url;
  }

  if (trimmed.startsWith('/')) {
    return formatApiUrl(trimmed);
  }

  return trimmed;
};
