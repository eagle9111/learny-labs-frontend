'use client';

import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { userTokenStorage } from '@/core/utils/tokenStorage';
import { formatApiUrl } from '@/core/apis/api_helpers';

interface AuthenticatedBoardImageProps {
  src: string;
  alt?: string;
  className?: string;
  onError?: () => void;
}

/**
 * Renders a protected backend image (e.g. /api/v1/documents/{id}/pages/{n})
 * by fetching it via axios with the Authorization Bearer header.
 *
 * This is needed because:
 * - The access token lives in JavaScript memory only (in-memory, not localStorage/cookie).
 * - Plain <img src="...?token=X"> fails when the token is null after a page reload
 *   because the in-memory token is wiped on refresh — the browser must then fall back
 *   to the HttpOnly cookie, but <img> tags do NOT send custom headers.
 * - This component fetches the image bytes via axios (which DOES attach the header),
 *   converts to a blob URL, and injects it into a standard <img> tag.
 */
export const AuthenticatedBoardImage: React.FC<AuthenticatedBoardImageProps> = ({
  src,
  alt = 'Educational Image',
  className,
  onError,
}) => {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  const fetchImage = useCallback(async () => {
    if (!src) return;

    const token = userTokenStorage.get();
    // Build the fully-qualified URL
    const fullUrl = src.startsWith('/') ? formatApiUrl(src) : src;

    try {
      const headers: Record<string, string> = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await axios.get(fullUrl, {
        headers,
        responseType: 'blob',
        withCredentials: true, // Send HttpOnly cookies as fallback
      });

      const objectUrl = URL.createObjectURL(response.data);
      setBlobUrl(objectUrl);
    } catch {
      setFailed(true);
      onError?.();
    }
  }, [src, onError]);

  useEffect(() => {
    fetchImage();
    // Cleanup blob URL on unmount to avoid memory leaks
    return () => {
      setBlobUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    };
  }, [fetchImage]);

  if (failed) return null;

  if (!blobUrl) {
    // Loading skeleton
    return (
      <div
        className={className}
        style={{ background: 'rgba(255,255,255,0.05)', minHeight: '200px', borderRadius: '8px' }}
        aria-label="Loading document page..."
      />
    );
  }

  return (
    <img
      src={blobUrl}
      alt={alt}
      className={className}
      loading="lazy"
    />
  );
};
