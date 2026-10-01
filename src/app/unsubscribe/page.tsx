import type { Metadata } from 'next';
import React, { Suspense } from 'react';
import { UnsubscribeScreen } from '@/features/auth/views/UnsubscribeScreen/UnsubscribeScreen';

export const metadata: Metadata = {
  title: 'Email Unsubscribe | Learny Labs',
  description: 'Manage and update your email notification preferences for Learny Labs.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function UnsubscribePage() {
  return (
    <Suspense fallback={null}>
      <UnsubscribeScreen />
    </Suspense>
  );
}
