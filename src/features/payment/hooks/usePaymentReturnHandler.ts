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

    if (!txId && !resultParam) return;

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
      showAlert.error('Payment was not completed or was cancelled. No charges were made.');
      cleanupUrlParams();
      return;
    }

    if (txId) {
      handledRef.current = true;
      globalHandledKeys.add(dedupKey);

      let attempts = 0;
      const maxAttempts = 6;
      let isCancelled = false;

      const pollReconciliation = async () => {
        if (isCancelled) return;
        attempts++;
        try {
          const res = await paymentApi.reconcileStatus(txId);
          const creditsAwarded = res.credits || (res as unknown as { credits_awarded?: number }).credits_awarded || 0;

          if (res.status === PaymentStatus.SUCCESS) {
            showAlert.success(
              `Payment confirmed! ${creditsAwarded.toLocaleString()} study credits have been added to your account.`
            );
            if (res.user_current_credits !== undefined) {
              updateCredits(res.user_current_credits);
            }
            refreshFunds(true).catch(() => {});
            cleanupUrlParams();
            return;
          }

          if (res.status === PaymentStatus.FAILED) {
            showAlert.error(res.message || 'Payment attempt failed or expired unpaid.');
            refreshFunds(true).catch(() => {});
            cleanupUrlParams();
            return;
          }

          // If still pending and attempts remain, poll again after delay
          if (attempts < maxAttempts) {
            setTimeout(pollReconciliation, 2000);
          } else {
            // Reached polling limit without final outcome
            showAlert.info('Payment is being processed by Whish Pay. Your credits will appear shortly.');
            refreshFunds(true).catch(() => {});
            cleanupUrlParams();
          }
        } catch {
          if (attempts < maxAttempts) {
            setTimeout(pollReconciliation, 2000);
          } else {
            refreshFunds(true).catch(() => {});
            cleanupUrlParams();
          }
        }
      };

      pollReconciliation();
      return () => {
        isCancelled = true;
      };
    }

    if (isSuccess) {
      handledRef.current = true;
      globalHandledKeys.add(dedupKey);
      refreshFunds(true).catch(() => {});
      showAlert.success('Payment completed successfully! Your study credits have been updated.');
      cleanupUrlParams();
    }
  }, [searchParams, refreshFunds, updateCredits]);
};

