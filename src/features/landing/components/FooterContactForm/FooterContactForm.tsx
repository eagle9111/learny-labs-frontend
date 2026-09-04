'use client';

import React, { useRef } from 'react';
import {
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  FileText,
  Trash2,
  Paperclip,
} from 'lucide-react';
import { Select } from '@/core/shared/components/Select/Select';
import { useHelpReports } from '@/features/user_profile/hooks/useHelpReports';
import {
  HelpReportCategory,
  HELP_REPORT_CATEGORY_LABELS,
} from '@/features/user_profile/types/helpReports.types';
import styles from './FooterContactForm.module.css';

const CATEGORY_OPTIONS = Object.values(HelpReportCategory).map((cat) => ({
  value: cat,
  label: HELP_REPORT_CATEGORY_LABELS[cat],
}));

export const FooterContactForm: React.FC = () => {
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
    handleEmailChange,
    handleCategoryChange,
    handleSubjectChange,
    handleMessageChange,
    handleHoneypotChange,
    handleFileInputChange,
    handleRemoveFile,
    handleSubmit,
  } = useHelpReports();

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  if (isSuccess) {
    return (
      <div className={styles.successCard}>
        <div className={styles.successIconWrapper}>
          <CheckCircle2 className={styles.successIcon} size={28} />
        </div>
        <h3 className={styles.successTitle}>Inquiry Received</h3>
        <p className={styles.successDescription}>
          Thank you for reaching out! Our team has received your message and will follow up with you at{' '}
          <strong className={styles.highlightEmail}>{email}</strong> shortly.
        </p>
      </div>
    );
  }

  return (
    <form className={styles.formContainer} onSubmit={handleSubmit} noValidate>
      {/* Invisible Honeypot anti-bot field */}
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
      <div className={styles.formRow}>
        <div className={styles.fieldGroup}>
          <label className={styles.fieldLabel}>
            Topic
          </label>
          <Select
            options={CATEGORY_OPTIONS}
            value={category}
            onChange={(e) => handleCategoryChange(e.target.value as HelpReportCategory)}
            searchable={false}
            className={styles.selectInput}
          />
        </div>

        <div className={styles.fieldGroup}>
          <label htmlFor="footer-contact-email" className={styles.fieldLabel}>
            Your Email
          </label>
          <input
            id="footer-contact-email"
            type="email"
            value={email}
            placeholder='example@gmail.com'
            onChange={handleEmailChange}
            className={styles.input}
            required
          />
        </div>
      </div>

      {/* Row 2: Subject */}
      <div className={styles.fieldGroup}>
        <label htmlFor="footer-contact-subject" className={styles.fieldLabel}>
          Subject
        </label>
        <input
          id="footer-contact-subject"
          type="text"
          value={subject}
          onChange={handleSubjectChange}
          placeholder="What can we help you with?"
          className={styles.input}
          required
          maxLength={200}
        />
      </div>

      {/* Row 3: Message */}
      <div className={styles.fieldGroup}>
        <label htmlFor="footer-contact-message" className={styles.fieldLabel}>
          Message
        </label>
        {/* Original placeholder: "Please describe your question, institution details, or technical inquiry..." */}
        <textarea
          id="footer-contact-message"
          value={message}
          onChange={handleMessageChange}
          placeholder="Please describe your question or technical inquiry..."
          className={styles.textarea}
          required
          rows={4}
          maxLength={10000}
        />
      </div>

      {/* Row 4: Attachment & Action Bar */}
      <div className={styles.bottomBarRow}>
        <div className={styles.attachmentControl}>
          <input
            ref={fileInputRef}
            type="file"
            className={styles.hiddenFileInput}
            onChange={handleFileInputChange}
            accept=".png,.jpg,.jpeg,.webp,.pdf,.txt,.log,.json,.csv,.md,.doc,.docx"
          />

          {attachment ? (
            <div className={styles.attachmentChip}>
              <FileText size={14} className={styles.chipFileIcon} />
              <span className={styles.chipFileName} title={attachment.name}>
                {attachment.name}
              </span>
              <span className={styles.chipFileSize}>
                ({formatFileSize(attachment.size)})
              </span>
              <button
                type="button"
                className={styles.chipRemoveBtn}
                onClick={handleRemoveFile}
                title="Remove attachment"
                aria-label="Remove attachment"
              >
                <Trash2 size={13} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className={styles.attachTriggerBtn}
              onClick={triggerFileInput}
            >
              <Paperclip size={14} className={styles.attachIcon} />
              <span>Attach file</span>
              <span className={styles.attachHint}>Max 5MB</span>
            </button>
          )}
        </div>

        <button
          type="submit"
          className={styles.submitBtn}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 size={14} className={styles.spinner} />
              <span>Sending...</span>
            </>
          ) : (
            <>
              <span>Send Message</span>
              <Send size={13} className={styles.sendIcon} />
            </>
          )}
        </button>
      </div>
    </form>
  );
};
