'use client';

import React from 'react';
import { Inbox, Trash2, Clock, Bell, CheckCircle2 } from 'lucide-react';
import { Navbar } from '@/core/shared/components/Navbar/Navbar';
import { useOrgNotifications } from '../../hooks/useOrgNotifications';
import styles from './OrgNotificationsView.module.css';

export const OrgNotificationsView: React.FC = () => {
  const { notifications, loading, error, deleteNotification } = useOrgNotifications();

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  return (
    <div className={styles.page}>
      <Navbar title="Notifications" hideMenuOnDesktop={false} showProjectSelector={false} />

      <main className={styles.main}>
        {/* Unified Top Header Bar */}
        <div className={styles.mediaUnifiedHeader}>
          <div className={styles.mediaHeaderTitleSection}>
            <div className={styles.mediaHeaderIconBadge}>
              <Bell size={18} />
            </div>
            <div className={styles.mediaHeaderMeta}>
              <div className={styles.mediaHeaderHeadingRow}>
                <h3 className={styles.mediaHeaderHeading}>Notifications</h3>
                <span className={styles.countBadge}>
                  {notifications.length} {notifications.length === 1 ? 'Message' : 'Messages'}
                </span>
              </div>
              <span className={styles.mediaHeaderSubtext}>
                Official platform communications, admin responses, and system updates
              </span>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && <div className={styles.errorBar}>{error}</div>}

        {/* Content */}
        {loading ? (
          <div className={styles.loadingContainer}>
            <div className={styles.spinner} />
            <span>Loading notifications...</span>
          </div>
        ) : notifications.length === 0 ? (
          <div className={styles.emptyCard}>
            <div className={styles.emptyIconCircle}>
              <Inbox size={30} />
            </div>
            <h2 className={styles.emptyTitle}>All caught up!</h2>
            <p className={styles.emptySubtitle}>
              You have no unread notifications or announcements at this time.
            </p>
            <div className={styles.emptyStatusBadge}>
              <CheckCircle2 size={13} />
              <span>Inbox is up to date</span>
            </div>
          </div>
        ) : (
          <ul className={styles.list}>
            {notifications.map((item) => (
              <li key={item.id} className={styles.card}>
                <div className={styles.cardHeader}>
                  <div className={styles.cardHeaderLeft}>
                    <div className={styles.iconCircle}>
                      <Bell size={16} />
                    </div>
                    <h2 className={styles.cardTitle}>{item.title}</h2>
                  </div>

                  <div className={styles.cardHeaderRight}>
                    <span className={styles.dateBadge}>
                      <Clock size={11} />
                      <span>{formatDate(item.created_at)}</span>
                    </span>
                    <button
                      type="button"
                      className={styles.deleteBtn}
                      onClick={() => deleteNotification(item.id)}
                      title="Delete notification"
                      aria-label="Delete notification"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <p className={styles.bodyText}>{item.message}</p>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
};
