'use client';

import React from 'react';
import styles from './ProjectSettingsSkeleton.module.css';

export const ProjectSettingsSkeleton: React.FC = () => {
  return (
    <div className={styles.container} aria-label="Loading project settings...">
      {/* Header */}
      <div className={styles.headerCard}>
        <div className={`${styles.headerIcon} ${styles.shimmerBase}`} />
        <div className={styles.headerInfo}>
          <div className={`${styles.headerTitle} ${styles.shimmerBase}`} />
          <div className={`${styles.headerSubtitle} ${styles.shimmerBase}`} />
        </div>
      </div>

      {/* Section 1: Configuration */}
      <div className={styles.sectionCard}>
        <div className={`${styles.sectionTitle} ${styles.shimmerBase}`} />
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className={styles.settingRow}>
            <div className={styles.settingInfo}>
              <div className={`${styles.settingLabel} ${styles.shimmerBase}`} />
              <div className={`${styles.settingDesc} ${styles.shimmerBase}`} />
            </div>
            <div className={`${styles.settingAction} ${styles.shimmerBase}`} />
          </div>
        ))}
      </div>

      {/* Section 2: Personalization */}
      <div className={styles.sectionCard}>
        <div className={`${styles.sectionTitle} ${styles.shimmerBase}`} />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className={styles.settingRow}>
            <div className={styles.settingInfo}>
              <div className={`${styles.settingLabel} ${styles.shimmerBase}`} />
              <div className={`${styles.settingDesc} ${styles.shimmerBase}`} />
            </div>
            <div className={`${styles.settingAction} ${styles.shimmerBase}`} />
          </div>
        ))}
      </div>

      {/* Section 3: Danger Zone */}
      <div className={`${styles.sectionCard} ${styles.dangerCard}`}>
        <div className={`${styles.sectionTitle} ${styles.shimmerBase}`} />
        <div className={styles.settingRow}>
          <div className={styles.settingInfo}>
            <div className={`${styles.settingLabel} ${styles.shimmerBase}`} />
            <div className={`${styles.settingDesc} ${styles.shimmerBase}`} />
          </div>
          <div className={`${styles.dangerBtn} ${styles.shimmerBase}`} />
        </div>
      </div>
    </div>
  );
};
