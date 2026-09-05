'use client';

import React, { useState, useEffect } from 'react';
import { X, Save, Edit3, AlertCircle, Users, Mail } from 'lucide-react';
import { AdminSentNotificationItem } from '../../interfaces/adminNotification.interface';
import styles from './AdminEditNotificationModal.module.css';

interface AdminEditNotificationModalProps {
  notification: AdminSentNotificationItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (id: string, title: string, message: string) => Promise<void>;
  loading?: boolean;
}

export const AdminEditNotificationModal: React.FC<AdminEditNotificationModalProps> = ({
  notification,
  isOpen,
  onClose,
  onSave,
  loading = false,
}) => {
  const [title, setTitle] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (notification) {
      setTitle(notification.title);
      setMessage(notification.message);
      setError(null);
    }
  }, [notification, isOpen]);

  if (!isOpen || !notification) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      setError('Title and message are required.');
      return;
    }

    try {
      await onSave(notification.id, title.trim(), message.trim());
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update notification';
      setError(msg);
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
            <Edit3 size={18} color="#2563eb" />
            <h2 className={styles.modalTitle}>Edit Notification</h2>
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
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.modalBody}>
            {/* Recipient Audience Info */}
            <div className={styles.audienceInfo}>
              {notification.is_broadcast ? (
                <>
                  <Users size={15} />
                  <span>Audience: <strong className={styles.audienceBadge}>All Users (Broadcast)</strong></span>
                </>
              ) : (
                <>
                  <Mail size={15} />
                  <span>Recipient: <strong className={styles.audienceBadge}>{notification.recipient_email || 'Specific User'}</strong></span>
                </>
              )}
            </div>

            {/* Title */}
            <div className={styles.inputGroup}>
              <label htmlFor="edit-msg-title" className={styles.fieldLabel}>
                Notification Title / Subject
              </label>
              <input
                id="edit-msg-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={styles.textInput}
                maxLength={300}
                required
              />
            </div>

            {/* Message */}
            <div className={styles.inputGroup}>
              <label htmlFor="edit-msg-body" className={styles.fieldLabel}>
                Message Content
              </label>
              <textarea
                id="edit-msg-body"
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
            <button type="submit" className={styles.saveBtn} disabled={loading}>
              {loading ? (
                <span>Saving...</span>
              ) : (
                <>
                  <Save size={14} />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
