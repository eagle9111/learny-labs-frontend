'use client';

import React from 'react';
import { ShieldAlert, MessageSquare, LogOut, CheckCircle2 } from 'lucide-react';
import styles from './FairUsagePausedModal.module.css';

interface FairUsagePausedModalProps {
  onRequestUnfreeze: () => void;
  onExit: () => void;
}

export const FairUsagePausedModal: React.FC<FairUsagePausedModalProps> = ({
  onRequestUnfreeze,
  onExit,
}) => {
  return (
    <div className={styles.overlay}>
      <div className={styles.modalCard}>
        <div className={styles.iconWrapper}>
          <ShieldAlert size={30} strokeWidth={2} />
        </div>

        <h2 className={styles.title}>Session Temporarily Paused</h2>

        <p className={styles.description}>
          We noticed unusually rapid activity on this session. To protect platform health and ensure
          a fair experience for everyone, your session has been paused for a quick review.
        </p>

        <div className={styles.savedBadge}>
          <CheckCircle2 size={15} className={styles.savedIcon} />
          <span>Your progress &amp; remaining time are fully saved</span>
        </div>

        <div className={styles.buttonGroup}>
          <button type="button" className={styles.unfreezeBtn} onClick={onRequestUnfreeze}>
            <MessageSquare size={17} />
            <span>Request Immediate Unfreeze</span>
          </button>
          <button type="button" className={styles.exitBtn} onClick={onExit}>
            <LogOut size={17} />
            <span>Exit Session</span>
          </button>
        </div>

        <p className={styles.legalNotice}>
          By using Learny Labs, you agreed to our{' '}
          <a
            href="/terms"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.legalLink}
          >
            Terms of Use
          </a>{' '}
          and{' '}
          <a
            href="/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.legalLink}
          >
            Privacy Policy
          </a>.
        </p>
      </div>
    </div>
  );
};
