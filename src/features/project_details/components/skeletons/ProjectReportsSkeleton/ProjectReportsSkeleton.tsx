'use client';

import React from 'react';
import styles from './ProjectReportsSkeleton.module.css';

export const ProjectReportsSkeleton: React.FC = () => {
  return (
    <div className={styles.container} aria-label="Loading performance report...">
      {/* Header */}
      <div className={styles.headerCard}>
        <div className={styles.headerLeft}>
          <div className={`${styles.headerIcon} ${styles.shimmerBase}`} />
          <div className={styles.headerInfo}>
            <div className={`${styles.headerTitle} ${styles.shimmerBase}`} />
            <div className={`${styles.headerSubtitle} ${styles.shimmerBase}`} />
          </div>
        </div>
        <div className={`${styles.sessionSelectPlaceholder} ${styles.shimmerBase}`} />
      </div>

      {/* KPI Cards */}
      <div className={styles.kpiGrid}>
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className={styles.kpiCard}>
            <div className={`${styles.kpiIcon} ${styles.shimmerBase}`} />
            <div className={styles.kpiContent}>
              <div className={`${styles.kpiLabel} ${styles.shimmerBase}`} />
              <div className={`${styles.kpiValue} ${styles.shimmerBase}`} />
            </div>
          </div>
        ))}
      </div>

      {/* Details Grid */}
      <div className={styles.detailsGrid}>
        {/* Mastery Overview */}
        <div className={styles.detailCard}>
          <div className={`${styles.detailTitle} ${styles.shimmerBase}`} />
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={styles.masteryRow}>
              <div className={styles.masteryRowHeader}>
                <div className={`${styles.masteryLabel} ${styles.shimmerBase}`} />
                <div className={`${styles.masteryScore} ${styles.shimmerBase}`} />
              </div>
              <div className={`${styles.masteryTrack} ${styles.shimmerBase}`} />
            </div>
          ))}
        </div>

        {/* Review Items */}
        <div className={styles.detailCard}>
          <div className={`${styles.detailTitle} ${styles.shimmerBase}`} />
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className={styles.reviewItem}>
              <div className={`${styles.reviewItemHeading} ${styles.shimmerBase}`} />
              <div className={`${styles.reviewItemText} ${styles.shimmerBase}`} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
