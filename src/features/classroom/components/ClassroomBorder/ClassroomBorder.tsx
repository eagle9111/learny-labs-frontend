import React from 'react';
import Image from 'next/image';
import learnyLabsLogo from '@/assets/logo/learny_labs_icon.png';
import { ClassroomBorderProps } from './interfaces/classroom-border.interface';
import { AIState } from '../../interfaces/classroom.interface';
import { useClassroomBorder } from './hooks/useClassroomBorder';
import styles from './ClassroomBorder.module.css';

export const ClassroomBorder: React.FC<ClassroomBorderProps & { timeConsumedSeconds?: number, maxTimeMinutes?: number, isPaused?: boolean }> = ({ 
  sessionName, 
  gradeLevel,
  timeConsumedSeconds,
  maxTimeMinutes,
  aiState,
  status
}) => {
  const { formattedDate, sessionInfo, timeDisplay, timeLabel } = useClassroomBorder(
    aiState || AIState.LISTENING,
    status || 'connected',
    { gradeLevel, timeConsumedSeconds, maxTimeMinutes }
  );

  return (
    <div className={styles.minimalHeader}>
      {/* Left side: Logo & Info */}
      <div className={styles.headerLeft}>
        <Image src={learnyLabsLogo} alt="Learny Labs Logo" width={32} height={32} priority className={styles.logoImage} />
        <span className={styles.brandName}>Learny Labs</span>
        
        <div className={styles.divider} />
        
        <span className={styles.sessionInfo}>
          {sessionInfo}
          {sessionName ? ` | ${sessionName}` : ''}
        </span>
      </div>

      {/* Right side: Timer & Date */}
      <div className={styles.headerRight}>
        {timeDisplay && (
          <>
            <span className={styles.timeCounter}>
              <span className={styles.timeLabel}>{timeLabel}</span> {timeDisplay}
            </span>
            <div className={styles.divider} />
          </>
        )}
        {formattedDate}
      </div>
    </div>
  );
};
