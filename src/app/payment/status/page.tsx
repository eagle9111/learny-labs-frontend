import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { PaymentStatusView } from '@/features/payment/views/PaymentStatusView/PaymentStatusView';

import styles from './PaymentStatusPage.module.css';

export const metadata: Metadata = {
  title: 'Payment Status — Learny Labs',
  description: 'Payment status verification',
  robots: {
    index: false,
    follow: false,
  },
};

export default function PaymentStatusPage() {
  return (
    <Suspense
      fallback={
        <div className={styles.loadingFallback}>
          Verifying payment status...
        </div>
      }
    >
      <PaymentStatusView />
    </Suspense>
  );
}
