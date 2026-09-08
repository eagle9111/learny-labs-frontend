'use client';

import React from 'react';
import styles from './OrgNotificationsSkeleton.module.css';

export const OrgNotificationsSkeleton: React.FC = () => {
  return (
    <div className={styles.container} aria-label="Loading notifications...">
      {/* Header */}
      <div className={styles.headerCard}>
        <div className={styles.headerLeft}>
          <div className={`${styles.headerIcon} ${styles.shimmerBase}`} />
          <div className={styles.headerInfo}>
            <div className={`${styles.headerTitle} ${styles.shimmerBase}`} />
            <div className={`${styles.headerSubtitle} ${styles.shimmerBase}`} />
          </div>
        </div>
        <div className={`${styles.headerBtn} ${styles.shimmerBase}`} />
      </div>

      {/* Notifications List */}
      <div className={styles.notificationsList}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className={styles.notificationCard}>
            <div className={styles.notificationTop}>
              <div className={styles.notificationHeaderLeft}>
                <div className={`${styles.itemIconBadge} ${styles.shimmerBase}`} />
                <div className={`${styles.itemTitle} ${styles.shimmerBase}`} />
              </div>
              <div className={`${styles.itemDate} ${styles.shimmerBase}`} />
            </div>
            <div className={`${styles.lineFull} ${styles.shimmerBase}`} />
            <div className={`${styles.lineShort} ${styles.shimmerBase}`} />
          </div>
        ))}
      </div>
    </div>
  );
};
