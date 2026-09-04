'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Send,
  Building2,
  HelpCircle,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  Shield,
  Check,
} from 'lucide-react';
import { AdminNotificationItem, AdminNotificationReplyRequest } from '../../interfaces/adminNotification.interface';
import { NotificationType, NotificationStatus } from '@/core/enums/notification.enum';
import styles from './AdminNotificationReplyModal.module.css';

interface AdminNotificationReplyModalProps {
  notification: AdminNotificationItem | null;
  isOpen: boolean;
  onClose: () => void;
  onReply: (payload: AdminNotificationReplyRequest) => Promise<boolean>;
  actionLoading: boolean;
}

export const AdminNotificationReplyModal: React.FC<AdminNotificationReplyModalProps> = ({
  notification,
  isOpen,
  onClose,
  onReply,
  actionLoading,
}) => {
  const [replyText, setReplyText] = useState<string>('');
  const [newLimit, setNewLimit] = useState<number | undefined>(undefined);
  const [selectedStatus, setSelectedStatus] = useState<NotificationStatus>(NotificationStatus.REPLIED);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  useEffect(() => {
    if (notification) {
      setReplyText(notification.admin_reply || '');
      setSelectedStatus(
        notification.status === NotificationStatus.PENDING
          ? NotificationStatus.REPLIED
          : notification.status
      );
      setError(null);
      setSuccess(false);

      setNewLimit(undefined);
    }
  }, [notification]);

  if (!isOpen || !notification) return null;

  const isLimitRequest = notification.type === NotificationType.LIMIT_INCREASE_REQUEST;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) {
      setError('Please provide a reply message.');
      return;
    }
    setError(null);

    const payload: AdminNotificationReplyRequest = {
      reply: replyText.trim(),
      status: selectedStatus,
      update_org_limit: isLimitRequest && newLimit ? newLimit : undefined,
    };

    try {
      const ok = await onReply(payload);
      if (ok) {
        setSuccess(true);
        setTimeout(() => {
          onClose();
        }, 800);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to send reply';
      setError(msg);
    }
  };

  const renderStatusBadge = (status: NotificationStatus) => {
    switch (status) {
      case NotificationStatus.PENDING:
        return <span className={styles.badgePending}>Pending</span>;
      case NotificationStatus.REPLIED:
        return <span className={styles.badgeReplied}>Replied</span>;
      case NotificationStatus.RESOLVED:
        return <span className={styles.badgeResolved}>Resolved</span>;
      case NotificationStatus.REJECTED:
        return <span className={styles.badgeRejected}>Rejected</span>;
      default:
        return null;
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
          <div className={styles.headerTitleGroup}>
            <div className={styles.modalTitleRow}>
              {isLimitRequest ? (
                <TrendingUp size={18} color="#2563eb" />
              ) : (
                <HelpCircle size={18} color="#7c3aed" />
              )}
              <h2 className={styles.modalTitle}>{notification.title}</h2>
              {renderStatusBadge(notification.status)}
            </div>
            <span className={styles.modalSubtitle}>
              Received on {new Date(notification.created_at).toLocaleString()}
            </span>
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

        {/* Body */}
        <div className={styles.modalBody}>
          {/* Metadata Grid */}
          <div className={styles.infoGrid}>
            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Organization</span>
              <span className={`${styles.infoValue} ${styles.infoValueOrg}`}>
                {notification.org_name || 'Individual / Personal'}
              </span>
            </div>

            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Sender Email</span>
              <span className={styles.infoValue}>{notification.sender_email || '—'}</span>
            </div>

            {isLimitRequest && (
              <>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Current Capacity</span>
                  <span className={styles.infoValue}>
                    {notification.current_org_students_count ?? '—'} /{' '}
                    {notification.current_org_limit ?? '—'} students
                  </span>
                </div>

                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Requested Limit</span>
                  <span className={styles.infoValue} style={{ color: '#16a34a' }}>
                    {typeof notification.data?.requested_limit === 'number'
                      ? `${notification.data.requested_limit} students`
                      : '—'}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* User Message / Justification Card */}
          <div className={styles.messageCard}>
            <div className={styles.messageHeader}>
              <span className={styles.messageTitle}>
                <Building2 size={14} />
                {isLimitRequest ? 'Capacity Request Justification' : 'Inquiry Message'}
              </span>
              <span className={styles.messageDate}>
                <Clock size={12} style={{ display: 'inline', marginRight: '4px' }} />
                {new Date(notification.created_at).toLocaleDateString()}
              </span>
            </div>
            <div className={styles.messageContent}>{notification.message}</div>
          </div>

          {/* Previous Reply if already replied */}
          {notification.admin_reply && (
            <div className={styles.previousReplyCard}>
              <span className={styles.previousReplyTitle}>
                <CheckCircle2 size={13} style={{ display: 'inline', marginRight: '4px' }} />
                Previous Response (Sent{' '}
                {notification.replied_at
                  ? new Date(notification.replied_at).toLocaleString()
                  : ''}
                )
              </span>
              <div className={styles.previousReplyText}>{notification.admin_reply}</div>
            </div>
          )}

          {/* Reply Form */}
          <form className={styles.replyForm} onSubmit={handleSubmit} id="reply-form">
            <div className={styles.formGroup}>
              <label htmlFor="admin-reply-text" className={styles.label}>
                Admin Reply Message
              </label>
              <textarea
                id="admin-reply-text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write an official response or instructions for the organization..."
                className={styles.textarea}
                maxLength={5000}
                required
              />
            </div>

            {/* Quick Limit Adjustment for Limit Increase Requests */}
            {isLimitRequest && (
              <div className={styles.limitAdjustmentBox}>
                <div className={styles.limitAdjustmentHeader}>
                  <Shield size={14} />
                  <span>Grant / Adjust Student Capacity Limit</span>
                </div>
                <div className={styles.limitAdjustmentRow}>
                  <label htmlFor="grant-limit-input" className={styles.label}>
                    New Max Students:
                  </label>
                  <input
                    id="grant-limit-input"
                    type="number"
                    min="1"
                    max="100000"
                    value={newLimit ?? ''}
                    placeholder="Leave empty to keep current limit..."
                    onChange={(e) =>
                      setNewLimit(e.target.value ? parseInt(e.target.value, 10) : undefined)
                    }
                    className={styles.limitInput}
                  />
                  <span className={styles.limitHelperText}>
                    (Setting this will immediately update the organization&apos;s active limit upon replying)
                  </span>
                </div>
              </div>
            )}

            {/* Status Selection */}
            <div className={styles.formGroup}>
              <div className={styles.statusRow}>
                <label htmlFor="status-select" className={styles.label}>
                  Set Status:
                </label>
                <select
                  id="status-select"
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value as NotificationStatus)}
                  className={styles.statusSelect}
                >
                  <option value={NotificationStatus.REPLIED}>Replied</option>
                  <option value={NotificationStatus.RESOLVED}>Resolved / Approved</option>
                  <option value={NotificationStatus.REJECTED}>Rejected</option>
                </select>
              </div>
            </div>

            {error && <div className={styles.errorBanner}>{error}</div>}
          </form>
        </div>

        {/* Footer */}
        <div className={styles.modalFooter}>
          <button type="button" className={styles.cancelBtn} onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            form="reply-form"
            className={styles.submitBtn}
            disabled={actionLoading || success}
          >
            {success ? (
              <>
                <Check size={14} />
                <span>Replied!</span>
              </>
            ) : actionLoading ? (
              <span>Sending...</span>
            ) : (
              <>
                <Send size={14} />
                <span>
                  {isLimitRequest && newLimit ? 'Send Reply & Update Limit' : 'Send Official Reply'}
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
