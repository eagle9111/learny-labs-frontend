'use client';

import { useEffect } from 'react';
import { usePaymentStore } from '../store/paymentStore';
import { useAuthStore } from '@/core/store/authStore';

export const usePaymentFunds = () => {
  const user = useAuthStore((state) => state.user);
  const funds = usePaymentStore((state) => state.funds);
  const isLoadingFunds = usePaymentStore((state) => state.isLoadingFunds);
  const fetchFunds = usePaymentStore((state) => state.fetchFunds);

  useEffect(() => {
    if (user) {
      fetchFunds().catch(() => {});
    }
  }, [user, fetchFunds]);

  const effectiveCredits = funds?.credits ?? user?.credits ?? 0;

  return {
    credits: effectiveCredits,
    funds,
    isLoading: isLoadingFunds,
    refreshFunds: () => fetchFunds(true),
  };
};
