import { useState, useCallback, useEffect } from 'react';
import { reviewApi } from '@/core/apis/review.api';
import { REVIEW_STORAGE_KEYS } from '../interfaces/review.interface';

interface UseAppReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  sessionId?: string;
  onSuccess?: () => void;
}

export const useAppReviewModal = ({
  isOpen,
  onClose,
  sessionId,
  onSuccess,
}: UseAppReviewModalProps) => {
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [feedbackText, setFeedbackText] = useState<string>('');
  const [dontShowAgain, setDontShowAgain] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return localStorage.getItem(REVIEW_STORAGE_KEYS.HIDE_REVIEW_PROMPT) === 'true';
    } catch {
      return false;
    }
  });
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>('Thank you for your feedback!');
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const resetForm = useCallback(() => {
    setRating(0);
    setHoverRating(0);
    setFeedbackText('');
    const isHidden = typeof window !== 'undefined' && localStorage.getItem(REVIEW_STORAGE_KEYS.HIDE_REVIEW_PROMPT) === 'true';
    setDontShowAgain(isHidden);
    setIsSubmitting(false);
    setIsDeleting(false);
    setIsSuccess(false);
    setSuccessMessage('Thank you for your feedback!');
    setIsEditing(false);
    setErrorMessage(null);
  }, []);

  // Fetch existing review status whenever the modal opens
  useEffect(() => {
    let isMounted = true;

    if (isOpen) {
      setIsLoading(true);
      setErrorMessage(null);

      if (typeof window !== 'undefined') {
        try {
          const isHidden = localStorage.getItem(REVIEW_STORAGE_KEYS.HIDE_REVIEW_PROMPT) === 'true';
          setDontShowAgain(isHidden);
        } catch {}
      }

      reviewApi
        .getReviewStatus()
        .then((status) => {
          if (!isMounted) return;
          if (status.has_reviewed && status.review) {
            setRating(status.review.rating);
            setFeedbackText(status.review.feedback_text || '');
            setIsEditing(true);

            if (typeof window !== 'undefined') {
              try {
                localStorage.setItem(REVIEW_STORAGE_KEYS.HAS_REVIEWED, 'true');
              } catch (e) {
                console.warn('[useAppReviewModal] Could not store preference:', e);
              }
            }
          } else {
            setIsEditing(false);
            setRating(0);
            setFeedbackText('');
            if (typeof window !== 'undefined') {
              try {
                localStorage.removeItem(REVIEW_STORAGE_KEYS.HAS_REVIEWED);
              } catch {}
            }
          }
        })
        .catch((err: unknown) => {
          console.warn('[useAppReviewModal] Failed to fetch review status:', err);
        })
        .finally(() => {
          if (isMounted) {
            setIsLoading(false);
          }
        });
    } else {
      resetForm();
    }

    return () => {
      isMounted = false;
    };
  }, [isOpen, resetForm]);

  const handleRatingSelect = useCallback((selected: number) => {
    setRating(selected);
    setErrorMessage(null);
  }, []);

  const handleFeedbackChange = useCallback((text: string) => {
    if (text.length <= 1000) {
      setFeedbackText(text);
    }
  }, []);

  const handleToggleDontShowAgain = useCallback(() => {
    setDontShowAgain((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        try {
          if (next) {
            localStorage.setItem(REVIEW_STORAGE_KEYS.HIDE_REVIEW_PROMPT, 'true');
          } else {
            localStorage.removeItem(REVIEW_STORAGE_KEYS.HIDE_REVIEW_PROMPT);
          }
        } catch (e) {
          console.warn('[useAppReviewModal] Could not update localStorage:', e);
        }
      }
      return next;
    });
  }, []);

  const handleDismiss = useCallback(() => {
    if (typeof window !== 'undefined') {
      try {
        if (dontShowAgain) {
          localStorage.setItem(REVIEW_STORAGE_KEYS.HIDE_REVIEW_PROMPT, 'true');
        } else {
          localStorage.removeItem(REVIEW_STORAGE_KEYS.HIDE_REVIEW_PROMPT);
        }
      } catch (e) {
        console.warn('[useAppReviewModal] Could not save preference to localStorage:', e);
      }
    }
    resetForm();
    onClose();
  }, [dontShowAgain, onClose, resetForm]);

  const handleSubmit = useCallback(async () => {
    if (rating === 0) {
      setErrorMessage('Please select a star rating between 1 and 5.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    const payload = {
      rating,
      feedback_text: feedbackText.trim() || undefined,
      session_id: sessionId,
    };

    try {
      if (isEditing) {
        await reviewApi.updateReview(payload);
        setSuccessMessage('Review updated successfully!');
      } else {
        await reviewApi.submitReview(payload);
        setSuccessMessage('Thank you for your feedback!');
      }

      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(REVIEW_STORAGE_KEYS.HAS_REVIEWED, 'true');
          if (dontShowAgain) {
            localStorage.setItem(REVIEW_STORAGE_KEYS.HIDE_REVIEW_PROMPT, 'true');
          } else {
            localStorage.removeItem(REVIEW_STORAGE_KEYS.HIDE_REVIEW_PROMPT);
          }
        } catch (e) {
          console.warn('[useAppReviewModal] Could not write localStorage:', e);
        }
      }

      setIsSuccess(true);
      if (onSuccess) {
        onSuccess();
      }

      setTimeout(() => {
        resetForm();
        onClose();
      }, 1500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save review. Please try again.';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  }, [dontShowAgain, feedbackText, isEditing, onClose, onSuccess, rating, resetForm, sessionId]);

  const handleDelete = useCallback(async () => {
    setIsDeleting(true);
    setErrorMessage(null);

    try {
      await reviewApi.deleteReview();

      if (typeof window !== 'undefined') {
        try {
          localStorage.removeItem(REVIEW_STORAGE_KEYS.HAS_REVIEWED);
          localStorage.removeItem(REVIEW_STORAGE_KEYS.HIDE_REVIEW_PROMPT);
        } catch (e) {
          console.warn('[useAppReviewModal] Could not remove localStorage key:', e);
        }
      }

      setSuccessMessage('Your review has been deleted.');
      setIsSuccess(true);
      setIsEditing(false);
      setRating(0);
      setFeedbackText('');

      if (onSuccess) {
        onSuccess();
      }

      setTimeout(() => {
        resetForm();
        onClose();
      }, 1400);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete review. Please try again.';
      setErrorMessage(msg);
    } finally {
      setIsDeleting(false);
    }
  }, [onClose, onSuccess, resetForm]);

  return {
    rating,
    hoverRating,
    feedbackText,
    dontShowAgain,
    isSubmitting,
    isDeleting,
    isLoading,
    isSuccess,
    successMessage,
    isEditing,
    errorMessage,
    setHoverRating,
    handleRatingSelect,
    handleFeedbackChange,
    handleToggleDontShowAgain,
    handleSubmit,
    handleDelete,
    handleDismiss,
    resetForm,
  };
};
