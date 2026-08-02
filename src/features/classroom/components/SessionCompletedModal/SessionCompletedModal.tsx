'use client';

import React from 'react';
import { Clock, ArrowLeft } from 'lucide-react';
import styles from './SessionCompletedModal.module.css';

interface SessionCompletedModalProps {
  onReturn: () => void;
}

export const SessionCompletedModal: React.FC<SessionCompletedModalProps> = ({ onReturn }) => {
  return (
    <div className={styles.overlay}>
      <div className={styles.modalCard}>
        <div className={styles.iconWrapper}>
          <Clock size={32} />
        </div>

        <h2 className={styles.title}>Session Completed</h2>

        <p className={styles.description}>
          You have reached the maximum allocated time for this session. You can review your Transcripts From Transcripts Page. All visuals you see are all Saved also .
        </p>

        <div className={styles.buttonGroup}>
          <button className={styles.returnBtn} onClick={onReturn}>
            <ArrowLeft size={18} /> Return to Options
          </button>
        </div>
      </div>
    </div>
  );
};
