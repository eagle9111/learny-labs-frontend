'use client';

import React from 'react';
import styles from './ProjectMediaSkeleton.module.css';

export const ProjectMediaSkeleton: React.FC = () => {
  return (
    <div className={styles.container} aria-label="Loading media simulations...">
      {/* Header */}
      <div className={styles.headerCard}>
        <div className={styles.headerLeft}>
          <div className={`${styles.headerIcon} ${styles.shimmerBase}`} />
          <div className={styles.headerInfo}>
            <div className={`${styles.headerTitle} ${styles.shimmerBase}`} />
            <div className={`${styles.headerSubtitle} ${styles.shimmerBase}`} />
          </div>
        </div>
        <div className={styles.headerControls}>
          <div className={`${styles.sessionSelectPlaceholder} ${styles.shimmerBase}`} />
          <div className={`${styles.tabPillPlaceholder} ${styles.shimmerBase}`} />
        </div>
      </div>

      {/* Media Grid */}
      <div className={styles.mediaGrid}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className={styles.mediaCard}>
            <div className={`${styles.mediaThumb} ${styles.shimmerBase}`} />
            <div className={styles.mediaContent}>
              <div className={`${styles.mediaTitle} ${styles.shimmerBase}`} />
              <div className={`${styles.mediaDescLine1} ${styles.shimmerBase}`} />
              <div className={`${styles.mediaDescLine2} ${styles.shimmerBase}`} />
              <div className={styles.mediaFooter}>
                <div className={`${styles.mediaBadge} ${styles.shimmerBase}`} />
                <div className={`${styles.mediaAction} ${styles.shimmerBase}`} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
