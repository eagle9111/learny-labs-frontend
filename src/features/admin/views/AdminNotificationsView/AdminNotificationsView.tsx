'use client';

import React from 'react';
import {
  RefreshCw,
  Reply,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Bell,
  Trash2,
  Plus,
} from 'lucide-react';
import { useAdminNotifications } from '../../hooks/useAdminNotifications';
import { AdminNotificationReplyModal } from '../../components/AdminNotificationReplyModal/AdminNotificationReplyModal';
import { AdminSendMessageModal } from '../../components/AdminSendMessageModal/AdminSendMessageModal';
import styles from './AdminNotificationsView.module.css';

export const AdminNotificationsView: React.FC = () => {
  const {
    notifications,
    total,
    totalPages,
    page,
    loading,
    error,
    selectedNotification,
    isReplyModalOpen,
    isSendMessageModalOpen,
    setIsSendMessageModalOpen,
    actionLoading,
    fetchNotifications,
    handlePageChange,
    handleOpenReply,
    handleCloseReply,
    handleSendReply,
    handleDelete,
  } = useAdminNotifications();

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.headerSection}>
        <div className={styles.headerTitles}>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>Admin Inbox</h1>
            <span className={styles.countBadge}>
              {notifications.length} Pending
            </span>
          </div>
          <p className={styles.subtitle}>
            Inquiries, seat increase requests, and direct user messages awaiting your response.
          </p>
        </div>

        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.sendBtn}
            onClick={() => setIsSendMessageModalOpen(true)}
          >
            <Plus size={14} />
            <span>Send Notification</span>
          </button>

          <button
            type="button"
            className={styles.refreshBtn}
            onClick={fetchNotifications}
            disabled={loading}
            title="Refresh inbox"
          >
            <RefreshCw size={14} className={loading ? styles.spinningIcon : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div className={styles.errorAlert} role="alert">
          <span>{error}</span>
          <button type="button" onClick={fetchNotifications} className={styles.retryBtn}>
            Retry
          </button>
        </div>
      )}

      {/* Notifications Table */}
      <div className={styles.tableContainer}>
        <div className={styles.tableScroll}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Sender / Organization</th>
                <th>Subject & Message</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4}>
                    <div className={styles.emptyState}>
                      <RefreshCw size={24} className={styles.spinningIcon} />
                      <span className={styles.emptyStateTitle}>Loading inbox...</span>
                    </div>
                  </td>
                </tr>
              ) : notifications.length === 0 ? (
                <tr>
                  <td colSpan={4}>
                    <div className={styles.emptyState}>
                      <div className={styles.emptyIconCircle}>
                        <Inbox size={26} />
                      </div>
                      <span className={styles.emptyStateTitle}>Inbox is clear</span>
                      <span>No pending messages or requests awaiting review.</span>
                    </div>
                  </td>
                </tr>
              ) : (
                notifications.map((n) => {
                  return (
                    <tr
                      key={n.id}
                      className={`${styles.tableRow} ${
                        !n.is_read_by_admin ? styles.tableRowUnread : ''
                      }`}
                    >
                      <td>
                        <div className={styles.orgCell}>
                          <span className={styles.orgName}>
                            {n.org_name || n.sender_name || 'Personal Account'}
                          </span>
                          <span className={styles.senderEmail}>
                            {n.sender_email || n.org_email_slug || '—'}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className={styles.subjectCell}>
                          <div className={styles.subjectTitleRow}>
                            {!n.is_read_by_admin && <span className={styles.unreadDot} />}
                            <span className={styles.subjectTitle} title={n.title}>
                              {n.title}
                            </span>
                          </div>
                          <span className={styles.messageSnippet} title={n.message}>
                            {n.message}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className={styles.dateText}>
                          {new Date(n.created_at).toLocaleDateString()}
                        </span>
                      </td>
                      <td>
                        <div className={styles.actionGroup}>
                          <button
                            type="button"
                            className={styles.actionBtn}
                            onClick={() => handleOpenReply(n)}
                            title="Reply to message"
                          >
                            <Reply size={13} />
                            <span>Reply</span>
                          </button>
                          <button
                            type="button"
                            className={styles.deleteActionBtn}
                            onClick={() => handleDelete(n.id)}
                            title="Delete notification"
                            aria-label="Delete notification"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className={styles.pagination}>
            <span className={styles.paginationInfo}>
              Showing page {page} of {totalPages} ({total} total)
            </span>
            <div className={styles.paginationBtns}>
              <button
                type="button"
                className={styles.pageBtn}
                onClick={() => handlePageChange(page - 1)}
                disabled={page <= 1}
                aria-label="Previous page"
              >
                <ChevronLeft size={16} />
              </button>
              <span className={styles.pageCurrent}>{page}</span>
              <button
                type="button"
                className={styles.pageBtn}
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= totalPages}
                aria-label="Next page"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Reply & Details Modal */}
      <AdminNotificationReplyModal
        notification={selectedNotification}
        isOpen={isReplyModalOpen}
        onClose={handleCloseReply}
        onReply={handleSendReply}
        actionLoading={actionLoading}
      />

      {/* Compose System Notification Modal */}
      <AdminSendMessageModal
        isOpen={isSendMessageModalOpen}
        onClose={() => setIsSendMessageModalOpen(false)}
        onSuccess={fetchNotifications}
      />
    </div>
  );
};
