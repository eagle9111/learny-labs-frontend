'use client';

import React from 'react';
import { Inbox, Trash2, Clock, Bell, CheckCheck } from 'lucide-react';
import { Navbar } from '@/core/shared/components/Navbar/Navbar';
import { useOrgNotifications } from '../../hooks/useOrgNotifications';
import { OrgNotificationsSkeleton } from '../../components/skeletons/OrgNotificationsSkeleton/OrgNotificationsSkeleton';
import styles from './OrgNotificationsView.module.css';

export const OrgNotificationsView: React.FC = () => {
  const {
    notifications,
    unreadCount,
    loading,
    error,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useOrgNotifications();

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  if (loading && notifications.length === 0) {
    return (
      <div className={styles.container}>
        <Navbar title="Notifications" hideMenuOnDesktop={false} showProjectSelector={false} />
        <div className={styles.mainArea}>
          <div className={styles.scrollArea}>
            <div className={styles.contentWrapper}>
              <OrgNotificationsSkeleton />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <Navbar
        title="Notifications"
        hideMenuOnDesktop={false}
        showProjectSelector={false}
        actions={
          unreadCount > 0 ? (
            <button
              type="button"
              className={styles.markAllReadBtn}
              onClick={markAllAsRead}
              title="Mark all notifications as read"
            >
              <CheckCheck size={14} />
              <span>
                <span className={styles.desktopOnlyText}>Mark all as read </span>
                <span className={styles.mobileOnlyText}>Read all </span>
                ({unreadCount})
              </span>
            </button>
          ) : null
        }
      />

      <div className={styles.mainArea}>
        <div className={styles.scrollArea}>
          <div className={styles.contentWrapper}>
            <div className={styles.tabContent}>
              <div className={styles.sidebarCard}>
                {/* Mobile Top Notifications Header */}
                <div className={styles.mobileNotificationsHeader}>
                  <div className={styles.mobileNotificationsTitleGroup}>
                    <Bell size={18} className={styles.mobileNotificationsIcon} />
                    <h2 className={styles.mobileNotificationsTitle}>Notifications</h2>
                  </div>
                  {unreadCount > 0 && (
                    <span className={styles.mobileUnreadBadge}>
                      {unreadCount} unread
                    </span>
                  )}
                </div>

                {/* Unified Card Body */}
                <div className={styles.sidebarCardBody}>
                  {error && <div className={styles.errorBar}>{error}</div>}

                  {loading ? (
                    <div className={styles.loadingContainer}>
                      <div className={styles.spinner} />
                      <span>Loading notifications...</span>
                    </div>
                  ) : notifications.length === 0 ? (
                    <div className={styles.emptyState}>
                      <div className={styles.emptyIconBadge}>
                        <Inbox size={28} />
                      </div>
                      <h4 className={styles.emptyTitle}>All caught up!</h4>
                      <p className={styles.emptySubtext}>
                        You have no notifications or announcements at this time.
                      </p>
                    </div>
                  ) : (
                    <div className={styles.notificationsList}>
                      {notifications.map((item) => (
                        <div
                          key={item.id}
                          className={`${styles.notificationCard} ${
                            !item.is_read ? styles.unreadCard : ''
                          }`}
                          onClick={() => {
                            if (!item.is_read) {
                              markAsRead(item.id);
                            }
                          }}
                        >
                          <div className={styles.notificationHeader}>
                            <div className={styles.notificationHeaderLeft}>
                              <div
                                className={`${styles.notificationIconBadge} ${
                                  !item.is_read ? styles.unreadIconBadge : ''
                                }`}
                              >
                                <Bell size={15} />
                              </div>
                              <h4 className={styles.notificationTitle}>{item.title}</h4>
                            </div>

                            <div className={styles.notificationHeaderRight}>
                              <span className={styles.notificationDate}>
                                <Clock size={12} />
                                <span>{formatDate(item.created_at)}</span>
                              </span>
                              <button
                                type="button"
                                className={styles.deleteBtn}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteNotification(item.id);
                                }}
                                title="Delete notification"
                                aria-label="Delete notification"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>

                          <p className={styles.notificationBody}>{item.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
