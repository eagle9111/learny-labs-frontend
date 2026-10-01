'use client';

import React from 'react';
import Link from 'next/link';
import { MailCheck, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useUnsubscribe } from '../../hooks/useUnsubscribe';
import styles from './UnsubscribeScreen.module.css';

export const UnsubscribeScreen: React.FC = () => {
  const { email, isLoading, isSuccess, errorMessage } = useUnsubscribe();

  const renderIcon = () => {
    if (errorMessage) {
      return (
        <div className={`${styles.iconWrapper} ${styles.iconWrapperError}`}>
          <ShieldAlert size={24} />
        </div>
      );
    }
    return (
      <div className={styles.iconWrapper}>
        {isSuccess ? <CheckCircle2 size={24} /> : <MailCheck size={24} />}
      </div>
    );
  };

  const getTitle = () => {
    if (isLoading) return 'Updating your preferences...';
    if (errorMessage) return 'Authentication Required';
    return 'You are unsubscribed';
  };

  const getDescription = () => {
    if (isLoading) return 'Please wait while we update your email notification settings.';
    if (errorMessage) return errorMessage;
    return 'We’ve updated your preferences. You will no longer receive platform announcements or non-transactional emails from Learny Labs.';
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        {renderIcon()}

        <h1 className={styles.title}>{getTitle()}</h1>

        <p className={styles.description}>{getDescription()}</p>

        {email && !errorMessage && (
          <div>
            <span className={styles.emailBadge}>{email}</span>
          </div>
        )}

        <div>
          <Link href="/" className={styles.btnPrimary}>
            Return to Learny Labs &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
};
