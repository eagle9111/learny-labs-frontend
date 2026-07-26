import React from 'react';
import { Clock } from 'lucide-react';
import styles from './ClassroomTimer.module.css';

interface ClassroomTimerProps {
  timeConsumedSeconds: number;
  maxTimeMinutes: number;
}

export const ClassroomTimer: React.FC<ClassroomTimerProps> = ({ timeConsumedSeconds, maxTimeMinutes }) => {
  const maxTimeSeconds = maxTimeMinutes * 60;
  const timeRemainingSeconds = Math.max(0, maxTimeSeconds - timeConsumedSeconds);
  
  const formatTime = (totalSeconds: number) => {
    const m = Math.floor(totalSeconds / 60);
    const s = Math.floor(totalSeconds % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const isWarning = timeRemainingSeconds <= 120 && timeRemainingSeconds > 60; // less than 2 mins
  const isCritical = timeRemainingSeconds <= 60; // less than 1 min

  return (
    <div className={`${styles.timerContainer} ${isWarning ? styles.warning : ''} ${isCritical ? styles.critical : ''}`}>
      <Clock size={14} />
      <span className={styles.timeText}>
        {formatTime(timeConsumedSeconds)} / {formatTime(maxTimeSeconds)}
      </span>
    </div>
  );
};
