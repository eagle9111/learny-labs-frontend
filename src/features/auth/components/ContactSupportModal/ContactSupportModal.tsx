import React from 'react';
import { X, Loader2, CheckCircle2, AlertCircle, Send } from 'lucide-react';
import { useContactSupport } from '../../hooks/useContactSupport';
import styles from './ContactSupportModal.module.css';

interface ContactSupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialEmail?: string;
  initialSubject?: string;
  initialMessage?: string;
  onSuccess?: () => void;
}

export const ContactSupportModal: React.FC<ContactSupportModalProps> = ({
  isOpen,
  onClose,
  initialEmail,
  initialSubject,
  initialMessage,
  onSuccess,
}) => {
  const {
    email,
    subject,
    message,
    isSubmitting,
    isSuccess,
    errorMessage,
    handleEmailChange,
    handleSubjectChange,
    handleMessageChange,
    handleSubmit,
    resetForm,
  } = useContactSupport({
    initialEmail,
    initialSubject,
    initialMessage,
    onSuccess,
  });

  if (!isOpen) return null;

  const handleModalClose = () => {
    resetForm();
    onClose();
  };

  return (
    <div className={styles.overlay} onClick={handleModalClose} role="dialog" aria-modal="true">
      <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.modalHeader}>
          <div className={styles.headerInfo}>
            <h3 className={styles.modalTitle}>Contact Support</h3>
            <p className={styles.modalSubtitle}>
              Send a direct message to our support team and we will assist you.
            </p>
          </div>
          <button
            type="button"
            className={styles.closeButton}
            onClick={handleModalClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        {isSuccess ? (
          <div className={styles.successBody}>
            <div className={styles.successIconWrapper}>
              <CheckCircle2 className={styles.successIcon} />
            </div>
            <h4 className={styles.successTitle}>Inquiry Sent</h4>
            <p className={styles.successDesc}>
              Thank you for reaching out. Our support team has received your message and will
              reply to <strong>{email}</strong> shortly.
            </p>
            <button type="button" className={styles.doneButton} onClick={handleModalClose}>
              Done
            </button>
          </div>
        ) : (
          <form className={styles.formBody} onSubmit={handleSubmit}>
            {errorMessage && (
              <div className={styles.errorBanner} role="alert">
                <AlertCircle className={styles.errorIcon} />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className={styles.inputGroup}>
              <label htmlFor="contact-email">Your Email Address</label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={handleEmailChange}
                placeholder="name@example.com"
                className={styles.input}
                maxLength={255}
                required
                autoFocus
              />
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="contact-subject">Subject</label>
              <input
                id="contact-subject"
                type="text"
                value={subject}
                onChange={handleSubjectChange}
                placeholder="e.g. Account Access / Reactivation Request"
                className={styles.input}
                maxLength={200}
                required
              />
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="contact-message">Message</label>
              <textarea
                id="contact-message"
                value={message}
                onChange={handleMessageChange}
                placeholder="Please provide details regarding your account inquiry..."
                className={styles.textarea}
                rows={4}
                maxLength={3000}
                required
              />
            </div>

            <div className={styles.actionsRow}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={handleModalClose}
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 size={15} className={styles.spinner} />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send size={14} />
                    <span>Send Message</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
