'use client';

import React from 'react';
import {
  RefreshCw,
  Reply,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Trash2,
  Plus,
  Edit3,
  Users,
  Mail,
  Send,
} from 'lucide-react';
import { useAdminNotifications } from '../../hooks/useAdminNotifications';
import { AdminNotificationReplyModal } from '../../components/AdminNotificationReplyModal/AdminNotificationReplyModal';
import { AdminSendMessageModal } from '../../components/AdminSendMessageModal/AdminSendMessageModal';
import { AdminEditNotificationModal } from '../../components/AdminEditNotificationModal/AdminEditNotificationModal';
import styles from './AdminNotificationsView.module.css';

export const AdminNotificationsView: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    // Inbox
    notifications,
    total,
    totalPages,
    page,
    loading,
    error,
    selectedNotification,
    isReplyModalOpen,
    handlePageChange,
    handleOpenReply,
    handleCloseReply,
    handleSendReply,
    handleDelete,
    // Sent
    sentNotifications,
    sentTotal,
    sentTotalPages,
    sentPage,
    sentLoading,
    sentError,
    selectedSentNotification,
    isEditModalOpen,
    handleSentPageChange,
    handleOpenEdit,
    handleCloseEdit,
    handleSaveEdit,
    handleDeleteSent,
    // Modals & General
    isSendMessageModalOpen,
    setIsSendMessageModalOpen,
    actionLoading,
    fetchNotifications,
    fetchSentNotifications,
    handleRefreshCurrent,
  } = useAdminNotifications();

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.headerSection}>
        <div className={styles.headerTitles}>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>Admin Notifications</h1>
            <span className={styles.countBadge}>
              {activeTab === 'inbox' ? `${notifications.length} Pending` : `${sentTotal} Sent`}
            </span>
          </div>
          <p className={styles.subtitle}>
            {activeTab === 'inbox'
              ? 'Inquiries, seat increase requests, and direct user messages awaiting your response.'
              : 'Announcements, broadcast updates, and messages you posted to users.'}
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
            onClick={handleRefreshCurrent}
            disabled={loading || sentLoading}
            title="Refresh list"
          >
            <RefreshCw size={14} className={loading || sentLoading ? styles.spinningIcon : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabsRow}>
        <button
          type="button"
          className={`${styles.tabBtn} ${activeTab === 'inbox' ? styles.tabBtnActive : ''}`}
          onClick={() => setActiveTab('inbox')}
        >
          <Inbox size={14} />
          <span>User Inquiries</span>
          <span className={styles.tabBadge}>{total}</span>
        </button>
        <button
          type="button"
          className={`${styles.tabBtn} ${activeTab === 'sent' ? styles.tabBtnActive : ''}`}
          onClick={() => setActiveTab('sent')}
        >
          <Send size={14} />
          <span>Sent Announcements</span>
          <span className={styles.tabBadge}>{sentTotal}</span>
        </button>
      </div>

      {(error || sentError) && (
        <div className={styles.errorAlert} role="alert">
          <span>{error || sentError}</span>
          <button type="button" onClick={handleRefreshCurrent} className={styles.retryBtn}>
            Retry
          </button>
        </div>
      )}

      {/* Inbox Tab Table */}
      {activeTab === 'inbox' && (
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
                  notifications.map((n) => (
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
                  ))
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
      )}

      {/* Sent Tab Table */}
      {activeTab === 'sent' && (
        <div className={styles.tableContainer}>
          <div className={styles.tableScroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Audience / Recipient</th>
                  <th>Title & Content</th>
                  <th>Date Sent</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sentLoading ? (
                  <tr>
                    <td colSpan={4}>
                      <div className={styles.emptyState}>
                        <RefreshCw size={24} className={styles.spinningIcon} />
                        <span className={styles.emptyStateTitle}>Loading sent notifications...</span>
                      </div>
                    </td>
                  </tr>
                ) : sentNotifications.length === 0 ? (
                  <tr>
                    <td colSpan={4}>
                      <div className={styles.emptyState}>
                        <div className={styles.emptyIconCircle}>
                          <Send size={26} />
                        </div>
                        <span className={styles.emptyStateTitle}>No notifications sent</span>
                        <span>Use the &quot;Send Notification&quot; button above to post announcements or direct messages.</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  sentNotifications.map((n) => (
                    <tr key={n.id} className={styles.tableRow}>
                      <td>
                        {n.is_broadcast ? (
                          <span className={styles.broadcastBadge}>
                            <Users size={12} />
                            <span>All Users</span>
                          </span>
                        ) : (
                          <span className={styles.directBadge} title={n.recipient_email || ''}>
                            <Mail size={12} />
                            <span>{n.recipient_email || 'Direct User'}</span>
                          </span>
                        )}
                      </td>
                      <td>
                        <div className={styles.subjectCell}>
                          <span className={styles.subjectTitle} title={n.title}>
                            {n.title}
                          </span>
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
                            onClick={() => handleOpenEdit(n)}
                            title="Edit notification"
                          >
                            <Edit3 size={13} />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            className={styles.deleteActionBtn}
                            onClick={() => handleDeleteSent(n.id)}
                            title="Delete notification"
                            aria-label="Delete notification"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Sent Pagination Footer */}
          {sentTotalPages > 1 && (
            <div className={styles.pagination}>
              <span className={styles.paginationInfo}>
                Showing page {sentPage} of {sentTotalPages} ({sentTotal} total)
              </span>
              <div className={styles.paginationBtns}>
                <button
                  type="button"
                  className={styles.pageBtn}
                  onClick={() => handleSentPageChange(sentPage - 1)}
                  disabled={sentPage <= 1}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className={styles.pageCurrent}>{sentPage}</span>
                <button
                  type="button"
                  className={styles.pageBtn}
                  onClick={() => handleSentPageChange(sentPage + 1)}
                  disabled={sentPage >= sentTotalPages}
                  aria-label="Next page"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Reply & Details Modal (Inbox) */}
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
        onSuccess={() => {
          fetchNotifications();
          fetchSentNotifications();
        }}
      />

      {/* Edit Sent Notification Modal */}
      <AdminEditNotificationModal
        notification={selectedSentNotification}
        isOpen={isEditModalOpen}
        onClose={handleCloseEdit}
        onSave={handleSaveEdit}
        loading={actionLoading}
      />
    </div>
  );
};
