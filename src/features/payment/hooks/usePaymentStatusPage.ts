'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export const usePaymentStatusPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const externalId = searchParams.get('externalId') || searchParams.get('external_id') || '';
  const result = (searchParams.get('result') || searchParams.get('status') || 'unknown').toLowerCase();
  const isSuccess = result === 'success';

  useEffect(() => {
    // Gracefully transfer user back to pricing page where status notifications are displayed
    const timer = setTimeout(() => {
      const queryParams = new URLSearchParams();
      if (externalId) queryParams.set('externalId', externalId);
      queryParams.set('status', isSuccess ? 'success' : 'failure');

      router.replace(`/pricing?${queryParams.toString()}`);
    }, 1200);

    return () => clearTimeout(timer);
  }, [externalId, isSuccess, router]);

  return {
    isSuccess,
    externalId,
  };
};
