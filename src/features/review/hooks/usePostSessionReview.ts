import { useState, useCallback, useEffect, useRef } from 'react';
import { reviewApi } from '@/core/apis/review.api';
import { REVIEW_STORAGE_KEYS } from '../interfaces/review.interface';

interface UsePostSessionReviewProps {
  isCompleted?: boolean;
  onProceedExit?: () => void;
}

export const usePostSessionReview = ({
  isCompleted = false,
  onProceedExit,
}: UsePostSessionReviewProps = {}) => {
  const [isReviewOpen, setIsReviewOpen] = useState<boolean>(false);
  const hasAutoPromptedRef = useRef<boolean>(false);
  const pendingExitActionRef = useRef<(() => void) | null>(null);

  const isPromptSuppressed = useCallback((): boolean => {
    if (typeof window === 'undefined') return true;
    try {
      return (
        localStorage.getItem(REVIEW_STORAGE_KEYS.HIDE_REVIEW_PROMPT) === 'true' ||
        localStorage.getItem(REVIEW_STORAGE_KEYS.HAS_REVIEWED) === 'true'
      );
    } catch {
      return false;
    }
  }, []);

  // When session completes, auto-prompt only if user hasn't reviewed yet and didn't suppress
  useEffect(() => {
    let isCancelled = false;

    if (isCompleted && !hasAutoPromptedRef.current) {
      if (isPromptSuppressed()) {
        return;
      }

      reviewApi
        .getReviewStatus()
        .then((status) => {
          if (isCancelled) return;
          if (status.has_reviewed) {
            // Already reviewed in DB: persist flag so we don't prompt again
            if (typeof window !== 'undefined') {
              try {
                localStorage.setItem(REVIEW_STORAGE_KEYS.HAS_REVIEWED, 'true');
              } catch (e) {
                console.warn('[usePostSessionReview] LocalStorage write error:', e);
              }
            }
            return;
          }

          hasAutoPromptedRef.current = true;
          const timer = setTimeout(() => {
            if (!isCancelled) {
              setIsReviewOpen(true);
            }
          }, 800);
          return () => clearTimeout(timer);
        })
        .catch(() => {
          // If error checking review, do not block the user
        });
    }

    return () => {
      isCancelled = true;
    };
  }, [isCompleted, isPromptSuppressed]);

  const openReview = useCallback((customExitAction?: () => void) => {
    if (customExitAction) {
      pendingExitActionRef.current = customExitAction;
    }
    setIsReviewOpen(true);
  }, []);

  const closeReview = useCallback(() => {
    setIsReviewOpen(false);
    if (pendingExitActionRef.current) {
      const exitFn = pendingExitActionRef.current;
      pendingExitActionRef.current = null;
      exitFn();
    } else if (onProceedExit) {
      onProceedExit();
    }
  }, [onProceedExit]);

  /** Intercept an exit action to prompt review first only if user has never reviewed */
  const requestExitWithReview = useCallback(
    (exitFn: () => void) => {
      if (isPromptSuppressed() || hasAutoPromptedRef.current) {
        exitFn();
        return;
      }

      reviewApi
        .getReviewStatus()
        .then((status) => {
          if (status.has_reviewed) {
            if (typeof window !== 'undefined') {
              try {
                localStorage.setItem(REVIEW_STORAGE_KEYS.HAS_REVIEWED, 'true');
              } catch (e) {
                console.warn('[usePostSessionReview] LocalStorage write error:', e);
              }
            }
            exitFn();
          } else {
            hasAutoPromptedRef.current = true;
            pendingExitActionRef.current = exitFn;
            setIsReviewOpen(true);
          }
        })
        .catch(() => {
          exitFn();
        });
    },
    [isPromptSuppressed]
  );

  return {
    isReviewOpen,
    openReview,
    closeReview,
    requestExitWithReview,
  };
};
