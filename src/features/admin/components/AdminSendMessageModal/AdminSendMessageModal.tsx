'use client';

import React, { useState } from 'react';
import { X, Send, Users, Mail, Bell, AlertCircle } from 'lucide-react';
import { adminNotificationService } from '../../services/adminNotification.service';
import styles from './AdminSendMessageModal.module.css';

interface AdminSendMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AdminSendMessageModal: React.FC<AdminSendMessageModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [audience, setAudience] = useState<'broadcast' | 'private'>('broadcast');
  const [recipientEmail, setRecipientEmail] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      setError('Title and message are required.');
      return;
    }

    if (audience === 'private' && !recipientEmail.trim()) {
      setError('Please provide the recipient user email address.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await adminNotificationService.sendMessage({
        title: title.trim(),
        message: message.trim(),
        recipient_email: audience === 'private' ? recipientEmail.trim() : undefined,
      });
      setTitle('');
      setMessage('');
      setRecipientEmail('');
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to send notification';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div
        className={styles.modal}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className={styles.modalHeader}>
          <div className={styles.modalTitleRow}>
            <Bell size={18} color="#2563eb" />
            <h2 className={styles.modalTitle}>Send System Notification</h2>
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} id="send-notification-form" className={styles.form}>
          <div className={styles.modalBody}>
            {/* Audience toggle */}
            <div className={styles.audienceSelector}>
              <button
                type="button"
                className={`${styles.audienceBtn} ${
                  audience === 'broadcast' ? styles.audienceBtnActive : ''
                }`}
                onClick={() => setAudience('broadcast')}
              >
                <Users size={14} />
                <span>All Users (Broadcast)</span>
              </button>
              <button
                type="button"
                className={`${styles.audienceBtn} ${
                  audience === 'private' ? styles.audienceBtnActive : ''
                }`}
                onClick={() => setAudience('private')}
              >
                <Mail size={14} />
                <span>Specific User by Email</span>
              </button>
            </div>

            {/* Recipient email input if private */}
            {audience === 'private' && (
              <div className={styles.inputGroup}>
                <label htmlFor="recipient-email-input" className={styles.fieldLabel}>
                  Recipient User Email Address
                </label>
                <input
                  id="recipient-email-input"
                  type="email"
                  placeholder="e.g. user@learny-labs.com or student@institution.edu"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  className={styles.textInput}
                  maxLength={255}
                  required
                />
                <span className={styles.fieldHint}>
                  The notification will be delivered directly to this user&apos;s personal inbox.
                </span>
              </div>
            )}

            {/* Title */}
            <div className={styles.inputGroup}>
              <label htmlFor="msg-title-input" className={styles.fieldLabel}>
                Notification Title / Subject
              </label>
              <input
                id="msg-title-input"
                type="text"
                placeholder="e.g. Platform Maintenance / Special Announcement"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={styles.textInput}
                maxLength={300}
                required
              />
            </div>

            {/* Message */}
            <div className={styles.inputGroup}>
              <label htmlFor="msg-body-input" className={styles.fieldLabel}>
                Message Content
              </label>
              <textarea
                id="msg-body-input"
                placeholder="Write your announcement or direct message here..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className={styles.textarea}
                maxLength={5000}
                required
              />
            </div>

            {error && (
              <div className={styles.errorBanner}>
                <AlertCircle size={14} />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className={styles.modalFooter}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className={styles.submitBtn} disabled={loading}>
              {loading ? (
                <span>Sending...</span>
              ) : (
                <>
                  <Send size={14} />
                  <span>
                    {audience === 'broadcast' ? 'Broadcast to All' : 'Send to User'}
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
