'use client';

import React from 'react';
import styles from './ProjectQuizzesSkeleton.module.css';

export const ProjectQuizzesSkeleton: React.FC = () => {
  return (
    <div className={styles.container} aria-label="Loading quizzes...">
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

      {/* Grid */}
      <div className={styles.quizzesGrid}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className={styles.quizCard}>
            <div className={styles.quizTop}>
              <div className={`${styles.quizIcon} ${styles.shimmerBase}`} />
              <div className={`${styles.quizBadge} ${styles.shimmerBase}`} />
            </div>

            <div className={`${styles.quizTitle} ${styles.shimmerBase}`} />

            <div className={styles.quizMetaRow}>
              <div className={`${styles.quizMetaItem} ${styles.shimmerBase}`} />
              <div className={`${styles.quizMetaItem} ${styles.shimmerBase}`} />
            </div>

            <div className={`${styles.quizProgressTrack} ${styles.shimmerBase}`} />

            <div className={styles.quizActions}>
              <div className={`${styles.quizActionBtn} ${styles.shimmerBase}`} />
              <div className={`${styles.quizActionBtn} ${styles.shimmerBase}`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
