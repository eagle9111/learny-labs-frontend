'use client';

import React from 'react';
import styles from './ProjectTranscriptsSkeleton.module.css';

export const ProjectTranscriptsSkeleton: React.FC = () => {
  return (
    <div className={styles.container} aria-label="Loading transcripts...">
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
          <div className={`${styles.exportBtnPlaceholder} ${styles.shimmerBase}`} />
        </div>
      </div>

      {/* Filter Bar */}
      <div className={styles.filterBar}>
        <div className={`${styles.filterPill} ${styles.shimmerBase}`} />
        <div className={`${styles.filterPill} ${styles.shimmerBase}`} />
        <div className={`${styles.filterPill} ${styles.shimmerBase}`} />
      </div>

      {/* Chat Messages */}
      <div className={styles.messagesCard}>
        {/* Tutor Message */}
        <div className={styles.bubbleAi}>
          <div className={styles.bubbleHeader}>
            <div className={`${styles.avatarDot} ${styles.shimmerBase}`} />
            <div className={`${styles.senderName} ${styles.shimmerBase}`} />
            <div className={`${styles.senderTime} ${styles.shimmerBase}`} />
          </div>
          <div className={`${styles.lineFull} ${styles.shimmerBase}`} />
          <div className={`${styles.lineMed} ${styles.shimmerBase}`} />
        </div>

        {/* User Message */}
        <div className={styles.bubbleUser}>
          <div className={styles.bubbleHeader}>
            <div className={`${styles.avatarDot} ${styles.shimmerBase}`} />
            <div className={`${styles.senderName} ${styles.shimmerBase}`} />
            <div className={`${styles.senderTime} ${styles.shimmerBase}`} />
          </div>
          <div className={`${styles.lineMed} ${styles.shimmerBase}`} />
        </div>

        {/* Tutor Message */}
        <div className={styles.bubbleAi}>
          <div className={styles.bubbleHeader}>
            <div className={`${styles.avatarDot} ${styles.shimmerBase}`} />
            <div className={`${styles.senderName} ${styles.shimmerBase}`} />
            <div className={`${styles.senderTime} ${styles.shimmerBase}`} />
          </div>
          <div className={`${styles.lineFull} ${styles.shimmerBase}`} />
          <div className={`${styles.lineFull} ${styles.shimmerBase}`} />
          <div className={`${styles.lineShort} ${styles.shimmerBase}`} />
        </div>

        {/* User Message */}
        <div className={styles.bubbleUser}>
          <div className={styles.bubbleHeader}>
            <div className={`${styles.avatarDot} ${styles.shimmerBase}`} />
            <div className={`${styles.senderName} ${styles.shimmerBase}`} />
            <div className={`${styles.senderTime} ${styles.shimmerBase}`} />
          </div>
          <div className={`${styles.lineShort} ${styles.shimmerBase}`} />
        </div>
      </div>
    </div>
  );
};
