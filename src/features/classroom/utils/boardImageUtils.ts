import { formatApiUrl } from '@/core/apis/api_helpers';
import { userTokenStorage } from '@/core/utils/tokenStorage';

/**
 * Extracts and formats image URLs for board display, handling markdown,
 * relative API paths, absolute URLs, and authenticating internal document endpoints.
 */
export const resolveBoardImageUrl = (rawContent: string): string => {
  if (!rawContent) return '';
  const trimmed = rawContent.trim();
  const token = userTokenStorage.get();

  const attachToken = (url: string): string => {
    if (!token) return url;
    if (url.includes('/api/v1/documents/') || url.includes('/documents/')) {
      if (!url.includes('token=')) {
        const separator = url.includes('?') ? '&' : '?';
        return `${url}${separator}token=${encodeURIComponent(token)}`;
      }
    }
    return url;
  };

  // Match Markdown image syntax: ![alt](url)
  const mdMatch = trimmed.match(/!\[.*?\]\((https?:\/\/[^\s)]+|\/[^\s)]+)\)/);
  if (mdMatch && mdMatch[1]) {
    const url = mdMatch[1];
    const resolved = url.startsWith('/') ? formatApiUrl(url) : url;
    return attachToken(resolved);
  }

  // Match standalone URL (absolute or relative)
  const urlMatch = trimmed.match(/(https?:\/\/[^\s'"<>]+|\/(?:api\/v1\/|documents\/|images\/|uploads\/)[^\s'"<>]+)/i);
  if (urlMatch && urlMatch[1]) {
    const url = urlMatch[1];
    const resolved = url.startsWith('/') ? formatApiUrl(url) : url;
    return attachToken(resolved);
  }

  if (trimmed.startsWith('/')) {
    return attachToken(formatApiUrl(trimmed));
  }

  return attachToken(trimmed);
};

/**
 * Returns true if the URL is a protected backend document page endpoint.
 * These endpoints require an Authorization header and cannot be loaded
 * with a plain <img src> if the in-memory token is null.
 */
export const isProtectedDocumentUrl = (rawContent: string): boolean => {
  if (!rawContent) return false;
  const trimmed = rawContent.trim();
  return (
    trimmed.includes('/api/v1/documents/') ||
    trimmed.includes('/documents/') ||
    /\/pages\/\d+/i.test(trimmed)
  );
};
