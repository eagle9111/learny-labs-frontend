'use client';

import React from 'react';
import styles from './StudentAnalyticsSkeleton.module.css';

export const StudentAnalyticsSkeleton: React.FC = () => {
  return (
    <div className={styles.container} aria-label="Loading student analytics...">
      {/* Header */}
      <div className={styles.headerCard}>
        <div className={styles.headerLeft}>
          <div className={`${styles.headerIcon} ${styles.shimmerBase}`} />
          <div className={styles.headerInfo}>
            <div className={`${styles.headerTitle} ${styles.shimmerBase}`} />
            <div className={`${styles.headerSubtitle} ${styles.shimmerBase}`} />
          </div>
        </div>
        <div className={styles.timeframeGroup}>
          <div className={`${styles.timeframeBtn} ${styles.shimmerBase}`} />
          <div className={`${styles.timeframeBtn} ${styles.shimmerBase}`} />
          <div className={`${styles.timeframeBtn} ${styles.shimmerBase}`} />
        </div>
      </div>

      {/* KPI Grid */}
      <div className={styles.kpiGrid}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className={styles.kpiCard}>
            <div className={`${styles.kpiLabel} ${styles.shimmerBase}`} />
            <div className={`${styles.kpiValue} ${styles.shimmerBase}`} />
          </div>
        ))}
      </div>

      {/* Student Analytics Chart Card */}
      <div className={styles.analyticsCard}>
        <div className={`${styles.studentSelectPlaceholder} ${styles.shimmerBase}`} />
        <div className={`${styles.chartPlaceholder} ${styles.shimmerBase}`} />
      </div>
    </div>
  );
};
