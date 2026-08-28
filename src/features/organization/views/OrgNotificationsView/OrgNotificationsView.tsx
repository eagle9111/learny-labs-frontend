'use client';

import React from 'react';
import { Inbox, RefreshCw, Trash2, Clock, Bell, MessageSquare } from 'lucide-react';
import { Navbar } from '@/core/shared/components/Navbar/Navbar';
import { useOrgNotifications } from '../../hooks/useOrgNotifications';
import styles from './OrgNotificationsView.module.css';

export const OrgNotificationsView: React.FC = () => {
  const { notifications, loading, error, refresh, deleteNotification } = useOrgNotifications();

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
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div className={styles.headerTitleStack}>
            <div className={styles.titleRow}>
              <h1 className={styles.pageTitle}>Notifications</h1>
              <span className={styles.countBadge}>
                {notifications.length} {notifications.length === 1 ? 'Message' : 'Messages'}
              </span>
            </div>
            <p className={styles.subtitle}>
              Official platform communications, admin responses, and system updates.
            </p>
          </div>

          <div className={styles.headerActions}>
            <button
              type="button"
              className={styles.refreshBtn}
              onClick={refresh}
              disabled={loading}
              title="Refresh notifications"
            >
              <RefreshCw size={14} className={loading ? styles.spin : ''} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Error Alert */}
        {error && <div className={styles.errorBar}>{error}</div>}

        {/* Content */}
        {loading ? (
          <div className={styles.loadingContainer}>
            <RefreshCw size={24} className={styles.spin} />
            <span>Loading notifications...</span>
          </div>
        ) : notifications.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIconCircle}>
              <Inbox size={26} />
            </div>
            <h2 className={styles.emptyTitle}>No notifications yet</h2>
            <p className={styles.emptySubtitle}>
              You&apos;re all caught up. Any replies from support or platform announcements will appear here.
            </p>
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
