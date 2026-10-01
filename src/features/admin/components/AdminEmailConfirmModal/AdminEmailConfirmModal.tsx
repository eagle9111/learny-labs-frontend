import React from 'react';
import { X, AlertTriangle, Send, Loader2 } from 'lucide-react';
import styles from './AdminEmailConfirmModal.module.css';

interface AdminEmailConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isSubmitting: boolean;
  recipientEmail: string;
  subject: string;
  senderName: string;
}

export const AdminEmailConfirmModal: React.FC<AdminEmailConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  isSubmitting,
  recipientEmail,
  subject,
  senderName,
}) => {
  if (!isOpen) return null;

  const isBroadcast = recipientEmail.trim().toLowerCase() === 'all';

  return (
    <div className={styles.backdrop} role="dialog" aria-modal="true">
      <div className={styles.modal}>
        <div className={styles.header}>
          <div className={styles.titleGroup}>
            <div
              className={`${styles.iconWrapper} ${
                isBroadcast ? styles.iconBroadcast : ''
              }`}
            >
              {isBroadcast ? <AlertTriangle size={20} /> : <Send size={18} />}
            </div>
            <h3 className={styles.title}>
              {isBroadcast ? 'Confirm Broadcast Email' : 'Confirm Email Dispatch'}
            </h3>
          </div>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className={styles.content}>
          {isBroadcast ? (
            <div className={styles.warningBox}>
              <strong>Attention: Broadcast Mode Selected!</strong>
              <p>
                This email will be dispatched to <strong>all active student and educator accounts</strong> across the entire Learny Labs platform. Please double-check your subject line and links before proceeding.
              </p>
            </div>
          ) : (
            <p>
              Please verify the dispatch details below. Once initiated, the email will be transmitted immediately via your high-deliverability SMTP service.
            </p>
          )}

          <div className={styles.detailsList}>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Recipient(s):</span>
              <span className={styles.detailValue}>
                {isBroadcast ? 'All Active Platform Users' : recipientEmail}
              </span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Sender:</span>
              <span className={styles.detailValue}>Learny Labs &lt;help@learny-labs.com&gt;</span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Subject:</span>
              <span className={styles.detailValue}>{subject}</span>
            </div>
          </div>
        </div>

        <div className={styles.footer}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="button"
            className={styles.confirmButton}
            onClick={onConfirm}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 size={16} />
                <span>Sending...</span>
              </>
            ) : (
              <>
                <Send size={16} />
                <span>Confirm & Send</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
