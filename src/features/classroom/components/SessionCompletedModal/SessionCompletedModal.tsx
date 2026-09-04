'use client';

import React from 'react';
import { Award, ArrowLeft, BarChart3 } from 'lucide-react';
import styles from './SessionCompletedModal.module.css';

interface SessionCompletedModalProps {
  onReturn: () => void;
  onViewReport: () => void;
}

export const SessionCompletedModal: React.FC<SessionCompletedModalProps> = ({ onReturn, onViewReport }) => {
  return (
    <div className={styles.overlay}>
      <div className={styles.modalCard}>
        <div className={styles.iconWrapper}>
          <Award size={32} />
        </div>

        <h2 className={styles.title}>Session Completed!</h2>

        <p className={styles.description}>
          Great work! You have finished this learning session. Check out your personalized performance summary, topics mastered, and next steps in your report.
        </p>

        <div className={styles.buttonGroup}>
          <button className={styles.reportBtn} onClick={onViewReport}>
            <BarChart3 size={18} /> View Session Report
          </button>
          <button className={styles.returnBtn} onClick={onReturn}>
            <ArrowLeft size={18} /> Return to Sessions
          </button>
        </div>
      </div>
    </div>
  );
};
