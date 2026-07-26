import React from 'react';
import { SessionBasicInfoProps } from '@/core/interfaces/session-ui.interface';
import { InfoTooltip } from '@/core/shared/components/InfoTooltip/InfoTooltip';
import styles from './SessionBasicInfo.module.css';

export const SessionBasicInfo: React.FC<SessionBasicInfoProps> = ({
  name,
  learningGoal,
  setName,
  setLearningGoal,
  disableLearningGoal,
}) => {
  return (
    <>
      <div className={styles.formGroup}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <label className={styles.label}>Session Name <span style={{ color: 'var(--color-error)' }}>*</span></label>
          <InfoTooltip content="Give your session a memorable name, like 'Calculus Midterm Prep' or 'French Vocabulary'." />
        </div>
        <input
          type="text"
          className={styles.input}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Intro to Calculus"
          required
        />
      </div>

      <div className={styles.formGroup}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <label className={styles.label}>Specific Learning Goal <span style={{ color: 'var(--color-error)' }}>*</span></label>
          <InfoTooltip content="Briefly describe what you want to achieve. The AI will use this as its primary objective for the session." />
        </div>
        <textarea
          className={styles.textarea}
          value={learningGoal}
          onChange={(e) => setLearningGoal(e.target.value)}
          placeholder="What exactly do you want to achieve in these 15 minutes?"
          disabled={disableLearningGoal}
          required
          style={{ opacity: disableLearningGoal ? 0.6 : 1, cursor: disableLearningGoal ? 'not-allowed' : 'text' }}
        />
      </div>
    </>
  );
};
