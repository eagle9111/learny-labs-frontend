'use client';

import React from 'react';
import styles from './ManageUsersSkeleton.module.css';

export const ManageUsersSkeleton: React.FC = () => {
  return (
    <div className={styles.container} aria-label="Loading user management...">
      {/* Header */}
      <div className={styles.headerCard}>
        <div className={styles.headerLeft}>
          <div className={`${styles.headerIcon} ${styles.shimmerBase}`} />
          <div className={styles.headerInfo}>
            <div className={styles.headerTitleRow}>
              <div className={`${styles.headerTitle} ${styles.shimmerBase}`} />
              <div className={`${styles.seatsBadge} ${styles.shimmerBase}`} />
            </div>
            <div className={`${styles.headerSubtitle} ${styles.shimmerBase}`} />
          </div>
        </div>
        <div className={`${styles.headerBtn} ${styles.shimmerBase}`} />
      </div>

      {/* Toolbar */}
      <div className={styles.toolbarCard}>
        <div className={`${styles.searchPlaceholder} ${styles.shimmerBase}`} />
        <div className={styles.filterTabsGroup}>
          <div className={`${styles.filterTab} ${styles.shimmerBase}`} />
          <div className={`${styles.filterTab} ${styles.shimmerBase}`} />
          <div className={`${styles.filterTab} ${styles.shimmerBase}`} />
        </div>
      </div>

      {/* Table Card */}
      <div className={styles.tableCard}>
        <div className={styles.tableHeaderRow}>
          <div className={`${styles.thItem} ${styles.shimmerBase}`} />
          <div className={`${styles.thItem} ${styles.shimmerBase}`} />
          <div className={`${styles.thItem} ${styles.shimmerBase}`} />
          <div className={`${styles.thItem} ${styles.shimmerBase}`} />
          <div className={`${styles.thItem} ${styles.shimmerBase}`} />
        </div>

        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className={styles.tableRow}>
            <div className={styles.userCell}>
              <div className={`${styles.userAvatar} ${styles.shimmerBase}`} />
              <div className={styles.userMeta}>
                <div className={`${styles.userName} ${styles.shimmerBase}`} />
                <div className={`${styles.userEmail} ${styles.shimmerBase}`} />
              </div>
            </div>
            <div className={`${styles.cellMedium} ${styles.shimmerBase}`} />
            <div className={`${styles.cellSmall} ${styles.shimmerBase}`} />
            <div className={`${styles.cellSmall} ${styles.shimmerBase}`} />
            <div className={`${styles.switchPlaceholder} ${styles.shimmerBase}`} />
          </div>
        ))}
      </div>
    </div>
  );
};
