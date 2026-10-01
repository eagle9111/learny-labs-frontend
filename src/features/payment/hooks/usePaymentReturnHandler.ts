'use client';

import { useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { paymentApi } from '@/core/apis/payment.api';
import { usePaymentStore } from '@/features/payment/store/paymentStore';
import { PaymentStatus } from '../enums/payment.enums';
import { showAlert } from '@/core/shared/alert';

/**
 * Module-level dedup guard. Prevents double-alerting when this hook is
 * mounted in multiple layout variants or when the component remounts.
 * The ref-based guard only protects within a single instance lifecycle.
 */
const globalHandledKeys = new Set<string>();

export const usePaymentReturnHandler = () => {
  const searchParams = useSearchParams();
  const refreshFunds = usePaymentStore((state) => state.fetchFunds);
  const updateCredits = usePaymentStore((state) => state.updateCredits);
  const handledRef = useRef<boolean>(false);

  useEffect(() => {
    if (handledRef.current) return;

    const txId =
      searchParams.get('transaction_id') ||
      searchParams.get('externalId') ||
      searchParams.get('external_id');
    const resultParam = (
      searchParams.get('payment') ||
      searchParams.get('status') ||
      searchParams.get('result') ||
      ''
    ).toLowerCase();

    // Build a unique dedup key for this specific return event
    const dedupKey = `${txId || 'none'}_${resultParam}`;
    if (globalHandledKeys.has(dedupKey)) {
      handledRef.current = true;
      return;
    }

    const isFailure =
      resultParam === 'failure' ||
      resultParam === 'failed' ||
      resultParam === 'rejected' ||
      resultParam === 'cancel' ||
      resultParam === 'cancelled' ||
      resultParam === 'error' ||
      resultParam === 'expired';

    const isSuccess = resultParam === 'success';

    const cleanupUrlParams = () => {
      try {
        if (typeof window !== 'undefined') {
          const url = new URL(window.location.href);
          url.searchParams.delete('payment');
          url.searchParams.delete('status');
          url.searchParams.delete('result');
          url.searchParams.delete('externalId');
          url.searchParams.delete('external_id');
          url.searchParams.delete('transaction_id');
          window.history.replaceState({}, '', url.pathname + (url.search ? url.search : ''));
        }
      } catch {
        // Safe fallback
      }
    };

    if (isFailure) {
      handledRef.current = true;
      globalHandledKeys.add(dedupKey);
      showAlert.info('Payment was cancelled or rejected. No charges were made to your account.');
      cleanupUrlParams();
    } else if (txId) {
      handledRef.current = true;
      globalHandledKeys.add(dedupKey);
      paymentApi
        .reconcileStatus(txId)
        .then((res) => {
          if (res.status === 'success') {
            showAlert.success(
              `Payment confirmed! ${res.credits.toLocaleString()} study credits have been credited to your account.`
            );
            updateCredits(res.user_current_credits);
            refreshFunds(true).catch(() => {});
          } else if (res.status === PaymentStatus.FAILED) {
            showAlert.info('Payment was not completed. No charges were made.');
          }
          cleanupUrlParams();
        })
        .catch(() => {
          refreshFunds(true).catch(() => {});
          cleanupUrlParams();
        });
    } else if (isSuccess) {
      handledRef.current = true;
      globalHandledKeys.add(dedupKey);
      refreshFunds(true).catch(() => {});
      showAlert.success('Payment completed successfully! Your study credits have been added.');
      cleanupUrlParams();
    }
  }, [searchParams, refreshFunds, updateCredits]);
};

