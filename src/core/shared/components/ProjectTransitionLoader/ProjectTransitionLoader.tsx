'use client';

import React from 'react';
import Image from 'next/image';
import learnyLabsLogo from '@/assets/logo/learny_labs_icon.png';
import styles from './ProjectTransitionLoader.module.css';

export interface ProjectTransitionLoaderProps {
  projectName?: string;
  message?: string;
}

export const ProjectTransitionLoader: React.FC<ProjectTransitionLoaderProps> = ({
  projectName,
  message,
}) => {
  return (
    <div className={styles.container} role="status" aria-live="polite">
      <div className={styles.loaderCard}>
        <div className={styles.pulseWrapper}>
          <div className={styles.pulseRing} />
          <div className={`${styles.pulseRing} ${styles.pulseRingDelay}`} />
          <Image
            src={learnyLabsLogo}
            alt="Learny Labs"
            width={44}
            height={44}
            className={styles.brandLogo}
            priority
          />
        </div>

        <div className={styles.textGroup}>
          <span className={styles.title}>
            {projectName ? `Switching to ${projectName}` : 'Opening Workspace'}
          </span>
          <span className={styles.subtitle}>
            {message || 'Loading your tutoring sessions and data...'}
          </span>
        </div>

        <div className={styles.progressBarTrack}>
          <div className={styles.progressBarFill} />
        </div>
      </div>
    </div>
  );
};
