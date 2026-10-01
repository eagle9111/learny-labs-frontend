import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { CheckoutPageView } from '@/features/payment/views/CheckoutPageView/CheckoutPageView';
import styles from './CheckoutPage.module.css';

export const metadata: Metadata = {
  title: 'Secure Checkout — Learny Labs',
  description: 'Complete your study credits purchase securely via Whish Money.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className={styles.loadingFallback}>
          Loading checkout...
        </div>
      }
    >
      <CheckoutPageView />
    </Suspense>
  );
}
