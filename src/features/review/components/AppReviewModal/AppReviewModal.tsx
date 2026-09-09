import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Star, X, Loader2 } from 'lucide-react';
import { useAppReviewModal } from '../../hooks/useAppReviewModal';
import styles from './AppReviewModal.module.css';

export interface AppReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  sessionId?: string;
  onSuccess?: () => void;
}

const RATING_LABELS: Record<number, string> = {
  1: 'Disappointing',
  2: 'Needs Improvement',
  3: 'Good / Helpful',
  4: 'Great Experience',
  5: 'Outstanding / Loved It!',
};

export const AppReviewModal: React.FC<AppReviewModalProps> = ({
  isOpen,
  onClose,
  sessionId,
  onSuccess,
}) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const {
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
  } = useAppReviewModal({ isOpen, onClose, sessionId, onSuccess });

  if (!isOpen || !mounted) return null;

  const activeRating = hoverRating || rating;
  const ratingDescription = activeRating > 0 ? RATING_LABELS[activeRating] || '' : '';

  return createPortal(
    <div className={styles.backdrop} onClick={handleDismiss} role="dialog" aria-modal="true">
      <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
        {/* Mobile Drag/Grab Handle for Bottom Sheet */}
        <div className={styles.dragHandle} />

        <button
          type="button"
          className={styles.closeButton}
          onClick={handleDismiss}
          aria-label="Close review dialog"
        >
          <X size={18} />
        </button>

        {isLoading ? (
          <div className={styles.loadingState}>
            <Loader2 size={24} className={styles.spinner} />
            <span>Loading your review...</span>
          </div>
        ) : isSuccess ? (
          <div className={styles.successState}>
            <h3 className={styles.successTitle}>{successMessage}</h3>
            <p className={styles.successSubtitle}>
              Your rating helps us improve your learning experience.
            </p>
          </div>
        ) : (
          <>
            <h3 className={styles.title}>
              {isEditing ? 'Edit Your Review' : 'How is your experience?'}
            </h3>
            <p className={styles.subtitle}>
              {isEditing
                ? 'Update your star rating or feedback below, or remove your review.'
                : 'Rate your study session with the AI tutor and share what we can improve.'}
            </p>

            {/* Interactive Stars */}
            <div className={styles.starsContainer} role="radiogroup" aria-label="Rate from 1 to 5 stars">
              {[1, 2, 3, 4, 5].map((starValue) => {
                const isFilled = starValue <= activeRating;
                return (
                  <button
                    key={starValue}
                    type="button"
                    className={`${styles.starButton} ${isFilled ? styles.starFilled : ''}`}
                    onClick={() => handleRatingSelect(starValue)}
                    onMouseEnter={() => setHoverRating(starValue)}
                    onMouseLeave={() => setHoverRating(0)}
                    aria-label={`${starValue} Star${starValue > 1 ? 's' : ''}`}
                    role="radio"
                    aria-checked={rating === starValue}
                  >
                    <Star
                      size={32}
                      fill={isFilled ? 'currentColor' : 'none'}
                      stroke="currentColor"
                      strokeWidth={1.8}
                    />
                  </button>
                );
              })}
            </div>

            {/* Rating Descriptor Label */}
            <div className={styles.ratingLabel}>{ratingDescription}</div>

            {/* Feedback Textarea */}
            <div className={styles.textareaContainer}>
              <textarea
                className={styles.textarea}
                placeholder="What did you like most? Or what felt confusing or needs work? (Optional)"
                value={feedbackText}
                onChange={(e) => handleFeedbackChange(e.target.value)}
                maxLength={1000}
                aria-label="Detailed feedback text"
              />
              <span className={styles.charCount}>{feedbackText.length}/1000</span>
            </div>

            {/* Error message */}
            {errorMessage && (
              <div className={styles.errorBanner} role="alert">
                {errorMessage}
              </div>
            )}

            {/* Don't show again toggle - only shown when creating first review */}
            {!isEditing && (
              <label className={styles.dontShowOption}>
                <input
                  type="checkbox"
                  className={styles.checkbox}
                  checked={dontShowAgain}
                  onChange={handleToggleDontShowAgain}
                />
                <span className={styles.dontShowText}>Don&apos;t ask me again automatically</span>
              </label>
            )}

            {/* Action Buttons */}
            {isEditing ? (
              <div className={styles.editActionsRow}>
                <button
                  type="button"
                  className={styles.deleteBtn}
                  onClick={handleDelete}
                  disabled={isSubmitting || isDeleting}
                >
                  {isDeleting ? (
                    <>
                      <Loader2 size={15} className={styles.spinner} />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <span>Delete Review</span>
                  )}
                </button>
                <div className={styles.rightActionsGroup}>
                  <button
                    type="button"
                    className={styles.cancelBtn}
                    onClick={handleDismiss}
                    disabled={isSubmitting || isDeleting}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className={styles.submitBtn}
                    onClick={handleSubmit}
                    disabled={isSubmitting || isDeleting || rating === 0}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={16} className={styles.spinner} />
                        <span>Updating...</span>
                      </>
                    ) : (
                      <span>Update Review</span>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className={styles.actionsRow}>
                <button
                  type="button"
                  className={styles.cancelBtn}
                  onClick={handleDismiss}
                  disabled={isSubmitting}
                >
                  Not Now
                </button>
                <button
                  type="button"
                  className={styles.submitBtn}
                  onClick={handleSubmit}
                  disabled={isSubmitting || rating === 0}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={16} className={styles.spinner} />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <span>Send Review</span>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>,
    document.body
  );
};
