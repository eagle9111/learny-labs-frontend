'use client';

import React from 'react';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { usePaymentStatusPage } from '../../hooks/usePaymentStatusPage';
import styles from './PaymentStatusView.module.css';

export const PaymentStatusView: React.FC = () => {
  const { isSuccess } = usePaymentStatusPage();

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={`${styles.iconWrapper} ${isSuccess ? styles.successIcon : styles.failureIcon}`}>
          {isSuccess ? <CheckCircle2 size={32} /> : <XCircle size={32} />}
        </div>

        <h1 className={styles.title}>
          {isSuccess ? 'Payment Successful' : 'Payment Incomplete'}
        </h1>

        <p className={styles.subtitle}>
          {isSuccess
            ? 'Your transaction has been approved. Redirecting to your updated balance...'
            : 'Payment was cancelled or rejected. No charges were made. Redirecting to plans...'}
        </p>

        <div className={styles.spinnerRow}>
          <Loader2 size={16} className={styles.spinner} />
          <span>Redirecting back...</span>
        </div>
      </div>
    </div>
  );
};
