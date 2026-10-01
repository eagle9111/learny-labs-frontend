'use client';

import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { userTokenStorage } from '@/core/utils/tokenStorage';
import { formatApiUrl } from '@/core/apis/api_helpers';
import styles from './AuthenticatedBoardImage.module.css';

interface AuthenticatedBoardImageProps {
  src: string;
  alt?: string;
  className?: string;
  onError?: () => void;
}

// Global in-memory cache of object URLs to prevent flashing/re-fetching across re-renders
const blobCache = new Map<string, string>();
const pendingRequests = new Map<string, Promise<string>>();

/**
 * Renders a protected backend image (e.g. /api/v1/documents/{id}/pages/{n})
 * by fetching it via axios with the Authorization Bearer header.
 *
 * Employs a module-level blobCache to eliminate flashing/reloading across parent re-renders.
 */
export const AuthenticatedBoardImage: React.FC<AuthenticatedBoardImageProps> = ({
  src,
  alt = 'Educational Image',
  className,
  onError,
}) => {
  const fullUrl = src ? (src.startsWith('/') ? formatApiUrl(src) : src) : '';
  const [blobUrl, setBlobUrl] = useState<string | null>(() => (fullUrl ? blobCache.get(fullUrl) || null : null));
  const [failed, setFailed] = useState(false);

  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  useEffect(() => {
    if (!fullUrl) return;

    // If already in cache, use it immediately
    const cached = blobCache.get(fullUrl);
    if (cached) {
      setBlobUrl(cached);
      setFailed(false);
      return;
    }

    let isMounted = true;

    const requestPromise = pendingRequests.get(fullUrl) || (async () => {
      const token = userTokenStorage.get();
      const headers: Record<string, string> = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await axios.get(fullUrl, {
        headers,
        responseType: 'blob',
        withCredentials: true,
      });

      const objectUrl = URL.createObjectURL(response.data);
      blobCache.set(fullUrl, objectUrl);
      return objectUrl;
    })();

    pendingRequests.set(fullUrl, requestPromise);

    requestPromise
      .then((url) => {
        if (isMounted) {
          setBlobUrl(url);
          setFailed(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setFailed(true);
          onErrorRef.current?.();
        }
      })
      .finally(() => {
        pendingRequests.delete(fullUrl);
      });

    return () => {
      isMounted = false;
    };
  }, [fullUrl]);

  if (failed) return null;

  if (!blobUrl) {
    return (
      <div
        className={`${styles.loadingSkeleton} ${className || ''}`.trim()}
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
