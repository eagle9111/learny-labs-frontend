import React from 'react';
import styles from './ClassroomLoader.module.css';

interface ClassroomLoaderProps {
  title?: string;
  subTitle?: string;
}

export const ClassroomLoader: React.FC<ClassroomLoaderProps> = ({
  title = 'Initializing Classroom',
  subTitle = 'Loading memory, context & lesson scope...'
}) => {
  return (
    <div className={styles.loaderOverlay}>
      {/* Central Apple Siri-Style Glowing Fluid Orb */}
      <div className={styles.orbContainer}>
        <div className={styles.atmosphereGlow} />
        <div className={styles.siriCoreOrb} />
        <div className={styles.siriAccentOrb} />
        <div className={styles.innerCore} />
      </div>

      {/* Sleek Shimmer Status Typography */}
      <div className={styles.statusTextGroup}>
        <span className={styles.mainTitle}>{title}</span>
        <span className={styles.subTitle}>{subTitle}</span>
      </div>
    </div>
  );
};
