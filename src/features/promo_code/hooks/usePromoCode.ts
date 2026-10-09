'use client';

import { useState, useCallback } from 'react';
import { promoCodeApi } from '@/core/apis/promo_code.api';
import { PromoCodeRedeemResponse } from '../interfaces/promo_code.interface';
import { usePaymentStore } from '@/features/payment/store/paymentStore';
import { useAuthStore } from '@/core/store/authStore';
import { showAlert } from '@/core/shared/alert';

export const MAX_PROMO_CODE_LENGTH = 10;

export const usePromoCode = () => {
  const [code, setCode] = useState<string>('');
  const [isRedeeming, setIsRedeeming] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<PromoCodeRedeemResponse | null>(null);

  const fetchFunds = usePaymentStore((state) => state.fetchFunds);
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

  const handleCodeChange = useCallback((raw: string) => {
    // Automatically uppercase, remove spaces, and cap at max 10 characters
    const sanitized = raw.replace(/\s+/g, '').toUpperCase().slice(0, MAX_PROMO_CODE_LENGTH);
    setCode(sanitized);
    if (error) setError(null);
  }, [error]);

  const redeem = useCallback(async () => {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) {
      showAlert.warning('Please enter a valid promo code');
      return;
    }

    setIsRedeeming(true);
    setError(null);
    setSuccessData(null);

    try {
      const res = await promoCodeApi.redeemPromoCode(trimmed);
      setSuccessData(res);
      setCode('');
      showAlert.success(`Promo code ${res.code} redeemed! +${res.credits_awarded} credits added to your account.`);

      // Refresh live credit balance across navbar and modals
      await fetchFunds(true).catch(() => {});
      if (user) {
        setUser({
          ...user,
          credits: res.new_balance,
        });
      }
    } catch (err: unknown) {
      let errorMsg = 'Failed to redeem promo code. Please check and try again.';
      if (typeof err === 'object' && err !== null && 'response' in err) {
        const axiosErr = err as { response?: { data?: { detail?: string } } };
        errorMsg = axiosErr.response?.data?.detail || errorMsg;
      } else if (err instanceof Error) {
        errorMsg = err.message;
      }
      setError(errorMsg);
    } finally {
      setIsRedeeming(false);
    }
  }, [code, fetchFunds, user, setUser]);

  const resetStatus = useCallback(() => {
    setError(null);
    setSuccessData(null);
  }, []);

  return {
    code,
    handleCodeChange,
    isRedeeming,
    error,
    successData,
    redeem,
    resetStatus,
    maxLength: MAX_PROMO_CODE_LENGTH,
  };
};
