import React from 'react';
import { ClassroomBorderProps } from './interfaces/classroom-border.interface';
import { useClassroomBorder } from './hooks/useClassroomBorder';
import { AIState } from '../../interfaces/classroom.interface';
import { ClassroomTimer } from '../ClassroomTimer/ClassroomTimer';
import styles from './ClassroomBorder.module.css';

export const ClassroomBorder: React.FC<ClassroomBorderProps & { timeConsumedSeconds?: number, maxTimeMinutes?: number, isPaused?: boolean }> = ({ aiState, status = 'connected', pingMs = 0, timeConsumedSeconds = 0, maxTimeMinutes = 15, isPaused = false, sessionName, gradeLevel }) => {
  const { borderClass, isConnecting, isDisconnected, isCompleted } = useClassroomBorder(aiState, status);

  const formattedDate = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const hasGrade = gradeLevel && gradeLevel.trim() && !gradeLevel.trim().toLowerCase().includes('none');
  const gradeText = hasGrade ? `GRADE: ${gradeLevel.trim().toUpperCase()}`:"";

  return (
    <div className={`${styles.boardFrame} ${borderClass}`}>
      {/* Real Classroom Top Header (Top Left Grade/Subject, Center Lesson Name, Right Underlined Date) */}
      <div className={styles.boardHeaderLayout}>
        <span className={styles.boardHeaderLeft}>
          {gradeText}
        </span>
        <span className={styles.boardHeaderCenter}>
          {sessionName ? sessionName : ''}
        </span>
        <span className={styles.boardHeaderRight}>
          {formattedDate}
        </span>
      </div>

      {/* Top Status & Ping Badge Mounted on White Board */}
      <div className={styles.topStatusBadge}>
        <div className={styles.statusIndicatorGroup}>
          {isCompleted ? (
            <>
              <div className={styles.grayPulseDot} />
              <span className={styles.statusCompletedText}>Session Completed</span>
            </>
          ) : isPaused ? (
            <>
              <div className={styles.yellowPulseDot} />
              <span className={styles.statusConnectingText}>Paused</span>
            </>
          ) : isConnecting ? (
            <>
              <div className={styles.yellowPulseDot} />
              <span className={styles.statusConnectingText}>Connecting</span>
            </>
          ) : isDisconnected ? (
            <>
              <div className={styles.redPulseDot} />
              <span className={styles.statusDisconnectedText}>Disconnected</span>
            </>
          ) : (
            <>
              <div className={styles.greenPulseDot} />
              <span className={styles.statusConnectedText}>Connected</span>
              {pingMs > 0 && <span className={styles.pingText}>({pingMs}ms)</span>}
            </>
          )}
        </div>

        <span className={styles.dividerDot}>•</span>

        <span className={`${styles.aiStateText} ${
          isCompleted ? styles.stateCompleted :
          isPaused ? styles.stateIdle :
          aiState === AIState.THINKING ? styles.stateThinking :
          aiState === AIState.SPEAKING ? styles.stateExplaining :
          aiState === AIState.LISTENING ? styles.stateListening :
          styles.stateIdle
        }`}>
          {isCompleted ? 'COMPLETED' : 
           isPaused ? 'PAUSED' : 
           aiState === AIState.SETUP ? 'CONNECTING' : 
           aiState === AIState.THINKING ? 'THINKING' : 
           aiState === AIState.SPEAKING ? 'EXPLAINING' : 
           aiState === AIState.LISTENING ? 'LISTENING' : 
           'DOING NOTHING'}
        </span>

        {/* Visual Waveform Equalizer */}
        {!isPaused && !isCompleted && (
          <div className={styles.visualWaveform}>
            <div className={styles.waveBar} />
            <div className={styles.waveBar} />
            <div className={styles.waveBar} />
            <div className={styles.waveBar} />
            <div className={styles.waveBar} />
            <div className={styles.waveBar} />
            <div className={styles.waveBar} />
          </div>
        )}

        <span className={styles.dividerDot}>•</span>
        
        <ClassroomTimer timeConsumedSeconds={timeConsumedSeconds} maxTimeMinutes={maxTimeMinutes} />
      </div>
    </div>
  );
};
