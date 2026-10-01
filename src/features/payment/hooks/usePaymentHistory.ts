'use client';

import { useState, useEffect, useCallback } from 'react';
import { paymentApi } from '@/core/apis/payment.api';
import { PaymentTransactionItem } from '../interfaces/payment.interface';

export const usePaymentHistory = (initialPage = 1, limit = 20) => {
  const [transactions, setTransactions] = useState<PaymentTransactionItem[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(initialPage);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const loadHistory = useCallback(async (targetPage: number) => {
    try {
      setIsLoading(true);
      const res = await paymentApi.getPaymentHistory(targetPage, limit);
      setTransactions(res.items);
      setTotal(res.total);
      setPage(res.page);
    } catch {
      setTransactions([]);
    } finally {
      setIsLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    loadHistory(page).catch(() => {});
  }, [loadHistory, page]);

  // Auto-refresh if any recent transaction is still in pending state
  useEffect(() => {
    const hasPending = transactions.some(
      (tx) => tx.status && tx.status.toLowerCase() === 'pending'
    );
    if (!hasPending) return;

    const timer = setTimeout(() => {
      loadHistory(page).catch(() => {});
    }, 4000);

    return () => clearTimeout(timer);
  }, [transactions, loadHistory, page]);

  const refreshHistory = useCallback(() => {
    return loadHistory(page);
  }, [loadHistory, page]);

  return {
    transactions,
    total,
    page,
    setPage,
    isLoading,
    refreshHistory,
  };
};
