'use client';

import React from 'react';
import { X, TrendingUp, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { useOrgLimitRequest } from '../../hooks/useOrgLimitRequest';
import styles from './OrgLimitRequestModal.module.css';

interface OrgLimitRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLimit?: number;
  currentStudentsCount?: number;
}

export const OrgLimitRequestModal: React.FC<OrgLimitRequestModalProps> = ({
  isOpen,
  onClose,
  currentLimit = 50,
  currentStudentsCount = 0,
}) => {
  const {
    requestedLimit,
    setRequestedLimit,
    justificationMessage,
    setJustificationMessage,
    loading,
    error,
    successMessage,
    handleSubmit,
  } = useOrgLimitRequest({
    isOpen,
    currentLimit,
    currentStudentsCount,
  });

  if (!isOpen) return null;

  const usagePercent = currentLimit > 0
    ? Math.min(100, Math.round((currentStudentsCount / currentLimit) * 100))
    : 0;

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div
        className={styles.modal}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Header */}
        <div className={styles.modalHeader}>
          <div className={styles.headerTitleRow}>
            <TrendingUp size={18} className={styles.headerIcon} />
            <h2 className={styles.modalTitle}>Request Student Limit Increase</h2>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className={styles.modalBody}>
          {/* Current Capacity Progress Card */}
          <div className={styles.capacityCard}>
            <div className={styles.capacityCardHeader}>
              <span className={styles.capacityLabel}>Current Capacity Usage</span>
              <span className={styles.capacityValue}>
                {currentStudentsCount} of {currentLimit} seats ({usagePercent}%)
              </span>
            </div>
            <progress
              className={styles.progressBar}
              value={currentStudentsCount}
              max={currentLimit}
              aria-label="Capacity Usage"
            />
          </div>

          {/* Form */}
          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.inputGroup}>
              <label htmlFor="req-limit-input" className={styles.fieldLabel}>
                Desired Student Capacity
              </label>
              <input
                id="req-limit-input"
                type="number"
                min={currentLimit + 1}
                max="100000"
                value={requestedLimit}
                onChange={(e) =>
                  setRequestedLimit(e.target.value ? parseInt(e.target.value, 10) : '')
                }
                placeholder={`e.g. ${currentLimit + 50}`}
                className={styles.textInput}
                required
              />
              <span className={styles.fieldHint}>
                Specify total number of student accounts needed for your institution.
              </span>
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="req-message-input" className={styles.fieldLabel}>
                Justification & Plan
              </label>
              <textarea
                id="req-message-input"
                value={justificationMessage}
                onChange={(e) => setJustificationMessage(e.target.value)}
                placeholder="Explain why your institution needs additional student seats (e.g., upcoming semester intake, new department onboarding, classroom expansion)..."
                className={styles.textarea}
                maxLength={3000}
                required
              />
              <span className={styles.fieldHint}>
                This message will be reviewed directly by the platform administration team.
              </span>
            </div>

            {error && (
              <div className={styles.errorBanner}>
                <AlertCircle size={15} />
                <span>{error}</span>
              </div>
            )}

            {successMessage && (
              <div className={styles.successBanner}>
                <CheckCircle2 size={15} />
                <span>{successMessage}</span>
              </div>
            )}

            <button
              type="submit"
              className={styles.submitBtn}
              disabled={loading}
            >
              {loading ? (
                <span>Submitting Request...</span>
              ) : (
                <>
                  <Send size={14} />
                  <span>Submit Capacity Request</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
