'use client';

import React from 'react';
import { ShieldAlert, LogOut, Clock } from 'lucide-react';
import styles from './TokenLimitModal.module.css';

interface TokenLimitModalProps {
  countdownText: string;
  onExit: () => void;
}

export const TokenLimitModal: React.FC<TokenLimitModalProps> = ({
  countdownText,
  onExit,
}) => {
  return (
    <div className={styles.overlay}>
      <div className={styles.modalCard}>
        <div className={styles.iconWrapper}>
          <ShieldAlert size={34} />
        </div>

        <h2 className={styles.title}>Daily Token Limit Reached</h2>

        <p className={styles.description}>
          You have consumed your daily quota of AI token credits. Live tutoring and new session activity are paused They will Reset In Few Hours.
        </p>

        <div className={styles.timerBadge}>
          <Clock size={16} className={styles.timerIcon} />
          <span>Resets in: <strong className={styles.timerCountdown}>{countdownText}</strong></span>
        </div>

        <div className={styles.buttonGroup}>
          <button className={styles.exitBtn} onClick={onExit}>
            <LogOut size={18} /> Exit Session
          </button>
        </div>
      </div>
    </div>
  );
};
