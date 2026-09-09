import { useState, useEffect, useCallback } from 'react';
import { reviewApi } from '@/core/apis/review.api';
import { REVIEW_STORAGE_KEYS } from '../interfaces/review.interface';

export const useOverviewReviewPrompt = () => {
  const [isReviewOpen, setIsReviewOpen] = useState<boolean>(false);
  const [reviewSessionId, setReviewSessionId] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let pendingSessionId: string | null = null;
    try {
      pendingSessionId = sessionStorage.getItem(REVIEW_STORAGE_KEYS.PENDING_SESSION_REVIEW);
    } catch {
      return;
    }

    if (!pendingSessionId) return;

    // Clear the pending marker immediately so it only prompts once on returning to overview
    try {
      sessionStorage.removeItem(REVIEW_STORAGE_KEYS.PENDING_SESSION_REVIEW);
    } catch (e) {
      console.warn('[useOverviewReviewPrompt] Could not clear pending review key:', e);
    }

    // Check if user has opted out of automated review prompts or already reviewed
    try {
      if (
        localStorage.getItem(REVIEW_STORAGE_KEYS.HIDE_REVIEW_PROMPT) === 'true' ||
        localStorage.getItem(REVIEW_STORAGE_KEYS.HAS_REVIEWED) === 'true'
      ) {
        return;
      }
    } catch {
      // Ignore storage error
    }

    let timer: ReturnType<typeof setTimeout> | null = null;

    // Check with backend if the user has already submitted a review
    reviewApi
      .getReviewStatus()
      .then((status) => {
        if (status.has_reviewed) {
          try {
            localStorage.setItem(REVIEW_STORAGE_KEYS.HAS_REVIEWED, 'true');
          } catch (e) {
            console.warn('[useOverviewReviewPrompt] LocalStorage write error:', e);
          }
          return;
        }

        // Prompt review smoothly on overview after the page settles
        timer = setTimeout(() => {
          setReviewSessionId(pendingSessionId || undefined);
          setIsReviewOpen(true);
        }, 400);
      })
      .catch((err: unknown) => {
        console.warn('[useOverviewReviewPrompt] Review status check failed:', err);
      });

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, []);

  const closeReview = useCallback(() => {
    setIsReviewOpen(false);
  }, []);

  return {
    isReviewOpen,
    reviewSessionId,
    closeReview,
  };
};
