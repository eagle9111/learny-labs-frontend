import { AIState, ConnectionStatus } from '../../../interfaces/classroom.interface';
import styles from '../ClassroomBorder.module.css';

export const useClassroomBorder = (
  aiState: AIState,
  status: ConnectionStatus = 'connected',
  { gradeLevel, timeConsumedSeconds, maxTimeMinutes }: { gradeLevel?: string, timeConsumedSeconds?: number, maxTimeMinutes?: number } = {}
) => {
  const getBorderClass = () => {
    switch (aiState) {
      case AIState.SETUP: return styles.stateSetup;
      case AIState.LISTENING: return styles.stateListening;
      case AIState.THINKING: return styles.stateThinking;
      case AIState.SPEAKING: return styles.stateSpeaking;
      default: return styles.stateListening;
    }
  };

  const isConnecting = status === 'connecting';
  const isDisconnected = status === 'disconnected';
  const isCompleted = status === 'completed';

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  const cleanGrade = gradeLevel ? gradeLevel.trim().replace(/^grade\s+/i, '').toUpperCase() : '';
  const hasGrade = cleanGrade && !['none', 'null', 'undefined', 'n/a'].includes(cleanGrade.toLowerCase());
  const sessionInfo = hasGrade ? `Grade ${cleanGrade} - AI Tutor Session` : 'AI Tutor Session';

  const formatTime = (seconds: number) => {
    const totalSecs = Math.max(0, Math.floor(seconds));
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  let timeDisplay = null;
  if (timeConsumedSeconds !== undefined) {
    if (maxTimeMinutes !== undefined) {
      const remainingSeconds = Math.max(0, maxTimeMinutes * 60 - timeConsumedSeconds);
      timeDisplay = formatTime(remainingSeconds);
    } else {
      timeDisplay = formatTime(timeConsumedSeconds);
    }
  }

  const timeLabel = maxTimeMinutes !== undefined ? 'Remaining:' : 'Duration:';

  return {
    borderClass: getBorderClass(),
    isConnecting,
    isDisconnected,
    isCompleted,
    formattedDate,
    sessionInfo,
    timeDisplay,
    timeLabel
  };
};
