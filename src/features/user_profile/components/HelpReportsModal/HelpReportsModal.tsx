import React, { useRef } from 'react';
import {
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Send,
  LifeBuoy,
  FileText,
  Trash2,
  Paperclip,
} from 'lucide-react';
import { Select } from '@/core/shared/components/Select/Select';
import { useHelpReports } from '../../hooks/useHelpReports';
import {
  HelpReportCategory,
  HELP_REPORT_CATEGORY_LABELS,
} from '../../types/helpReports.types';
import styles from './HelpReportsModal.module.css';

interface HelpReportsModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail?: string;
}

const CATEGORY_OPTIONS = Object.values(HelpReportCategory).map((cat) => ({
  value: cat,
  label: HELP_REPORT_CATEGORY_LABELS[cat],
}));


export const HelpReportsModal: React.FC<HelpReportsModalProps> = ({
  isOpen,
  onClose,
  userEmail = '',
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    email,
    category,
    subject,
    message,
    attachment,
    honeypot,
    isSubmitting,
    isSuccess,
    errorMessage,
    isDragging,
    handleEmailChange,
    handleCategoryChange,
    handleSubjectChange,
    handleMessageChange,
    handleHoneypotChange,
    handleFileInputChange,
    handleRemoveFile,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleSubmit,
    resetForm,
  } = useHelpReports({
    initialEmail: userEmail,
  });

  if (!isOpen) return null;

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div
      className={styles.overlay}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
    >
      <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.modalHeader}>
          <div className={styles.headerInfo}>
            <div className={styles.modalTitleRow}>
              <LifeBuoy size={16} className={styles.titleIcon} />
              <h2 id="help-modal-title" className={styles.modalTitle}>
                Help &amp; Reports
              </h2>
            </div>
            <p className={styles.modalSubtitle}>
              Send a message directly to our support team
            </p>
          </div>
          <button
            type="button"
            className={styles.closeButton}
            onClick={handleClose}
            aria-label="Close modal"
          >
            <X size={17} />
          </button>
        </div>

        {/* Success View */}
        {isSuccess ? (
          <div className={styles.successBody}>
            <div className={styles.successIconWrapper}>
              <CheckCircle2 className={styles.successIcon} />
            </div>
            <h3 className={styles.successTitle}>Inquiry Submitted</h3>
            <p className={styles.successDesc}>
              Thank you for reaching out. Our support team has received your message and will follow up with you at{' '}
              <strong>{email}</strong>.
            </p>
            <button type="button" className={styles.doneButton} onClick={handleClose}>
              Done
            </button>
          </div>
        ) : (
          /* Form View */
          <form className={styles.formBody} onSubmit={handleSubmit}>
            {/* Invisible Honeypot */}
            <input
              type="text"
              name="hp_website"
              value={honeypot}
              onChange={handleHoneypotChange}
              tabIndex={-1}
              autoComplete="off"
              className={styles.honeypotField}
              aria-hidden="true"
            />
            {errorMessage && (
              <div className={styles.errorBanner} role="alert">
                <AlertCircle size={15} className={styles.errorIcon} />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Row 1: Category & Email */}
            <div className={styles.twoColRow}>
              {/* Category Select List */}
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>
                  Topic / Category
                </label>
                <Select
                  options={CATEGORY_OPTIONS}
                  value={category}
                  onChange={(e) => handleCategoryChange(e.target.value as HelpReportCategory)}
                  searchable={false}
                  className={styles.selectInput}
                />
              </div>

              {/* Email Address */}
              <div className={styles.fieldGroup}>
                <label htmlFor="help-email" className={styles.fieldLabel}>
                  Your Email
                </label>
                <input
                  id="help-email"
                  type="email"
                  value={email}
                  onChange={handleEmailChange}
                  placeholder="you@example.com"
                  className={styles.input}
                  maxLength={255}
                  required
                />
              </div>
            </div>

            {/* Row 2: Subject */}
            <div className={styles.fieldGroup}>
              <label htmlFor="help-subject" className={styles.fieldLabel}>
                Subject Summary
              </label>
              <input
                id="help-subject"
                type="text"
                value={subject}
                onChange={handleSubjectChange}
                placeholder="Brief summary of your inquiry..."
                className={styles.input}
                required
                maxLength={200}
              />
            </div>

            {/* Row 3: Message Content */}
            <div className={styles.fieldGroup}>
              <label htmlFor="help-message" className={styles.fieldLabel}>
                Message Details
              </label>
              <textarea
                id="help-message"
                value={message}
                onChange={handleMessageChange}
                placeholder="Describe your question or issue with relevant details..."
                className={styles.textarea}
                required
                rows={3}
                maxLength={10000}
              />
            </div>

            {/* Row 4: Compact Attachment Bar */}
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel}>
                <span>Attachment</span>
                <span className={styles.optionalBadge}>Max 5MB (Optional)</span>
              </label>

              <input
                ref={fileInputRef}
                type="file"
                className={styles.hiddenFileInput}
                onChange={handleFileInputChange}
                accept=".png,.jpg,.jpeg,.webp,.pdf,.txt,.log,.json,.csv,.md,.doc,.docx"
              />

              {attachment ? (
                <div className={styles.compactAttachmentCard}>
                  <div className={styles.compactFileInfo}>
                    <FileText size={14} className={styles.compactFileIcon} />
                    <span className={styles.compactFileName} title={attachment.name}>
                      {attachment.name}
                    </span>
                    <span className={styles.compactFileSize}>
                      {formatFileSize(attachment.size)}
                    </span>
                  </div>
                  <button
                    type="button"
                    className={styles.compactRemoveBtn}
                    onClick={handleRemoveFile}
                    title="Remove attachment"
                    aria-label="Remove attachment"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ) : (
                <div
                  className={`${styles.compactDropzone} ${
                    isDragging ? styles.compactDropzoneDragging : ''
                  }`}
                  onClick={triggerFileInput}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      triggerFileInput();
                    }
                  }}
                >
                  <div className={styles.compactDropzoneLeft}>
                    <Paperclip size={13} className={styles.compactAttachIcon} />
                    <span className={styles.compactDropzoneText}>
                      Attach file{' '}
                      <span className={styles.compactDropzoneSub}>
                        (PNG, JPG, PDF, DOCX up to 5MB)
                      </span>
                    </span>
                  </div>
                  <span className={styles.compactBrowseBadge}>Browse</span>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className={styles.actionsRow}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={handleClose}
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={styles.submitButton}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={13} className={styles.spinner} />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send size={13} />
                    <span>Send Report</span>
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
