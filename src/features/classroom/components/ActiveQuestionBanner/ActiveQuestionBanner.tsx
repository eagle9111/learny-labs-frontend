import React from 'react';
import { ActiveQuestionBannerProps } from './interfaces/active-question-banner.interface';
import { AIState } from '../../interfaces/classroom.interface';
import styles from './ActiveQuestionBanner.module.css';

export const ActiveQuestionBanner: React.FC<ActiveQuestionBannerProps> = ({
  question,
  aiState = AIState.IDLE,
  isAiSpeaking = false
}) => {
  if (!question || !question.trim()) return null;

  const isSpeaking = isAiSpeaking || aiState === AIState.SPEAKING;
  const statusLabel = isSpeaking ? 'AI is speaking' : 'Your turn to answer';

  return (
    <div className={styles.bannerWrapper}>
      <div className={`${styles.bannerCard} ${isSpeaking ? styles.cardActive : ''}`}>
        <div className={styles.headerRow}>
          <span className={styles.categoryLabel}>Active Question</span>
          <div className={styles.statusIndicator}>
            <span className={`${styles.statusDot} ${isSpeaking ? styles.statusDotPulse : ''}`} />
            <span className={styles.statusText}>{statusLabel}</span>
          </div>
        </div>

        <p className={styles.questionText}>{question}</p>
      </div>
    </div>
  );
};
