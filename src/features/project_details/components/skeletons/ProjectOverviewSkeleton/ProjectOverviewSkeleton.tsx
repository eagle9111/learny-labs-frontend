'use client';

import React from 'react';
import styles from './ProjectOverviewSkeleton.module.css';

export const ProjectOverviewSkeleton: React.FC = () => {
  return (
    <div className={styles.container} aria-label="Loading project overview...">
      {/* Header Skeleton */}
      <div className={styles.headerCard}>
        <div className={`${styles.titleShimmer} ${styles.shimmerBase}`} />
        <div className={`${styles.subtitleShimmer} ${styles.shimmerBase}`} />
      </div>

      {/* Configuration Section Skeleton */}
      <div className={styles.sectionCard}>
        <div className={styles.sectionHeader}>
          <div className={`${styles.sectionTitleShimmer} ${styles.shimmerBase}`} />
        </div>

        <div className={styles.configGrid}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className={styles.configCard}>
              <div className={`${styles.configLabelShimmer} ${styles.shimmerBase}`} />
              <div className={`${styles.configValueShimmer} ${styles.shimmerBase}`} />
            </div>
          ))}
        </div>
      </div>

      {/* Sessions Section Skeleton */}
      <div className={styles.sectionCard}>
        <div className={styles.sectionHeader}>
          <div className={`${styles.sectionTitleShimmer} ${styles.shimmerBase}`} />
          <div className={`${styles.sectionActionShimmer} ${styles.shimmerBase}`} />
        </div>

        <div className={styles.sessionsList}>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className={styles.sessionRow}>
              <div className={styles.sessionLeft}>
                <div className={`${styles.sessionIconShimmer} ${styles.shimmerBase}`} />
                <div className={styles.sessionInfo}>
                  <div className={`${styles.sessionNameShimmer} ${styles.shimmerBase}`} />
                  <div className={`${styles.sessionMetaShimmer} ${styles.shimmerBase}`} />
                </div>
              </div>
              <div className={styles.sessionRight}>
                <div className={`${styles.sessionPillShimmer} ${styles.shimmerBase}`} />
                <div className={`${styles.sessionBtnShimmer} ${styles.shimmerBase}`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
