'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { X, Coins, ArrowRight } from 'lucide-react';
import styles from './InsufficientCreditsModal.module.css';

export interface InsufficientCreditsModalProps {
  isOpen: boolean;
  onClose: () => void;
  requiredCredits: number;
  currentCredits: number;
  serviceTitle?: string;
}

export const InsufficientCreditsModal: React.FC<InsufficientCreditsModalProps> = ({
  isOpen,
  onClose,
  requiredCredits,
  currentCredits,
  serviceTitle = 'this service',
}) => {
  const router = useRouter();

  if (!isOpen) return null;

  const difference = Math.max(0, requiredCredits - currentCredits);

  const handleTopUp = () => {
    onClose();
    router.push('/pricing');
  };

  return (
    <div
      className={styles.modalOverlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="insufficient-credits-title"
      onClick={onClose}
    >
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <div className={styles.headerIconBadge}>
            <Coins size={22} />
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>

        <div className={styles.modalBody}>
          <h3 id="insufficient-credits-title" className={styles.modalTitle}>
            Insufficient Credits
          </h3>
          <p className={styles.modalDescription}>
            You need <strong>{requiredCredits} credits</strong> to proceed with {serviceTitle}, but you currently have <strong>{currentCredits} credits</strong> in your balance.
          </p>

          <div className={styles.summaryCard}>
            <div className={styles.summaryRow}>
              <span className={styles.summaryLabel}>Required Cost</span>
              <span className={styles.summaryValue}>{requiredCredits} credits</span>
            </div>
            <div className={styles.summaryRow}>
              <span className={styles.summaryLabel}>Current Balance</span>
              <span className={styles.summaryValue}>{currentCredits} credits</span>
            </div>
            <div className={styles.summaryDivider} />
            <div className={styles.summaryRow}>
              <span className={styles.summaryLabel}>Additional Credits Needed</span>
              <span className={styles.summaryDifference}>+{difference} credits</span>
            </div>
          </div>
        </div>

        <div className={styles.modalFooter}>
          <button
            type="button"
            className={styles.cancelBtn}
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className={styles.topUpBtn}
            onClick={handleTopUp}
          >
            <span>Top Up Credits</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};
