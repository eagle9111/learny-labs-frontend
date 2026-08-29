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
  status,
  pingMs = 0,
  activeQuestion,
  isAiSpeaking = false
}) => {
  const { formattedDate, sessionInfo, timeDisplay, timeLabel } = useClassroomBorder(
    aiState || AIState.LISTENING,
    status || 'connected',
    { gradeLevel, timeConsumedSeconds, maxTimeMinutes }
  );

  const isSpeaking = isAiSpeaking || aiState === AIState.SPEAKING;

  const pingQualityClass = pingMs <= 0 
    ? styles.pingNeutral 
    : pingMs < 120 
    ? styles.pingGood 
    : pingMs < 300 
    ? styles.pingFair 
    : styles.pingPoor;

  const pingQualityLabel = pingMs <= 0 
    ? (status === 'connected' ? 'Connected' : 'Connecting')
    : `${pingMs}ms`;

  const pingTooltip = pingMs <= 0 
    ? 'Checking server connection latency...' 
    : `Server latency: ${pingMs}ms (${pingMs < 120 ? 'Optimal server & internet response' : pingMs < 300 ? 'Moderate latency' : 'High latency / slow connection'})`;

  return (
    <header className={styles.headerContainer} role="banner">
      {/* Primary Navigation Bar */}
      <div className={styles.minimalHeader}>
        {/* Left side: Logo & Brand & Session Info */}
        <div className={styles.headerLeft}>
          <Image src={learnyLabsLogo} alt="Learny Labs Logo" width={28} height={28} priority className={styles.logoImage} />
          <span className={styles.brandName}>Learny Labs</span>
          
          {sessionInfo && (
            <>
              <div className={styles.divider} />
              <span className={styles.sessionInfo}>
                {sessionInfo}
                {sessionName ? ` | ${sessionName}` : ''}
              </span>
            </>
          )}
        </div>

        {/* Right side: Ping Badge, Timer & Date */}
        <div className={styles.headerRight}>
          {/* Real-time Server Ping Badge */}
          <div className={`${styles.pingBadge} ${pingQualityClass}`} title={pingTooltip}>
            <span className={styles.pingDot} />
            <span className={styles.pingText}>{pingQualityLabel}</span>
          </div>

          {timeDisplay && (
            <>
              <div className={styles.divider} />
              <span className={styles.timeCounter} aria-label={`Session timer: ${timeDisplay}`}>
                <span className={styles.timeLabel}>{timeLabel}</span>
                <span className={styles.timeDigits}>{timeDisplay}</span>
              </span>
            </>
          )}

          <span className={styles.dateDisplay}>
            <div className={styles.divider} />
            {formattedDate}
          </span>
        </div>
      </div>

      {/* Integrated Question Sub-Header Bar */}
      {activeQuestion && activeQuestion.trim() && (
        <div className={styles.questionSubHeader}>
          <div className={styles.questionLeft}>
            <span className={styles.questionBadge}>Question</span>
            <span className={styles.questionText}>{activeQuestion}</span>
          </div>
          <div className={styles.questionRight}>
            <span className={`${styles.statusDot} ${isSpeaking ? styles.statusDotPulse : ''}`} />
            <span className={styles.statusText}>{isSpeaking ? 'AI Speaking' : 'Your Turn'}</span>
          </div>
        </div>
      )}
    </header>
  );
};
