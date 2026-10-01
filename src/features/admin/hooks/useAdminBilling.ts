'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { adminPaymentService } from '../services/adminPayment.service';
import {
  AdminPaymentAnalytics,
  AdminTransactionItem,
  AdminUserBalanceItem,
  AdminPaymentFilterStatus,
  AdminPaymentDateRangeOption,
  AdminBillingViewTab,
} from '../interfaces/adminPayment.interface';

export const useAdminBilling = () => {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<AdminBillingViewTab>(
    AdminBillingViewTab.OVERVIEW_TRANSACTIONS
  );

  // Analytics state
  const [dateRange, setDateRange] = useState<AdminPaymentDateRangeOption>(
    AdminPaymentDateRangeOption.ALL_TIME
  );
  const [customStartDate, setCustomStartDate] = useState<string>('');
  const [customEndDate, setCustomEndDate] = useState<string>('');
  const [analytics, setAnalytics] = useState<AdminPaymentAnalytics | null>(null);
  const [isAnalyticsLoading, setIsAnalyticsLoading] = useState<boolean>(true);
  const [analyticsError, setAnalyticsError] = useState<string | null>(null);

  // Transactions list state
  const [transactions, setTransactions] = useState<AdminTransactionItem[]>([]);
  const [transactionsTotal, setTransactionsTotal] = useState<number>(0);
  const [transactionsPage, setTransactionsPage] = useState<number>(1);
  const transactionsLimit = 15;
  const [isTransactionsLoading, setIsTransactionsLoading] = useState<boolean>(true);
  const [transactionsError, setTransactionsError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<AdminPaymentFilterStatus>(
    AdminPaymentFilterStatus.ALL
  );
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');

  // User balances state
  const [users, setUsers] = useState<AdminUserBalanceItem[]>([]);
  const [usersTotal, setUsersTotal] = useState<number>(0);
  const [usersPage, setUsersPage] = useState<number>(1);
  const usersLimit = 15;
  const [isUsersLoading, setIsUsersLoading] = useState<boolean>(false);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [userSearchTerm, setUserSearchTerm] = useState<string>('');
  const [debouncedUserSearch, setDebouncedUserSearch] = useState<string>('');
  const [totalCreditsRemainingInApp, setTotalCreditsRemainingInApp] = useState<number>(0);

  // Transaction details modal
  const [selectedTx, setSelectedTx] = useState<AdminTransactionItem | null>(null);

  // Refunding state
  const [isRefunding, setIsRefunding] = useState<boolean>(false);
  const [refundError, setRefundError] = useState<string | null>(null);
  const [refundSuccess, setRefundSuccess] = useState<string | null>(null);

  // Debounce search inputs
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const userSearchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleSearchChange = useCallback((value: string) => {
    setSearchTerm(value);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => {
      setDebouncedSearch(value);
      setTransactionsPage(1);
    }, 350);
  }, []);

  const handleUserSearchChange = useCallback((value: string) => {
    setUserSearchTerm(value);
    if (userSearchTimeoutRef.current) clearTimeout(userSearchTimeoutRef.current);
    userSearchTimeoutRef.current = setTimeout(() => {
      setDebouncedUserSearch(value);
      setUsersPage(1);
    }, 350);
  }, []);

  // Compute ISO dates for date-filtered queries
  const getDateIsoBounds = useCallback(() => {
    let startIso: string | undefined;
    let endIso: string | undefined;
    const now = new Date();

    if (dateRange === AdminPaymentDateRangeOption.CUSTOM) {
      if (customStartDate) startIso = new Date(customStartDate + 'T00:00:00Z').toISOString();
      if (customEndDate) endIso = new Date(customEndDate + 'T23:59:59Z').toISOString();
    } else if (dateRange === AdminPaymentDateRangeOption.TODAY) {
      startIso = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0).toISOString();
      endIso = now.toISOString();
    } else if (dateRange === AdminPaymentDateRangeOption.LAST_7_DAYS) {
      startIso = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
      endIso = now.toISOString();
    } else if (dateRange === AdminPaymentDateRangeOption.LAST_30_DAYS) {
      startIso = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
      endIso = now.toISOString();
    } else if (dateRange === AdminPaymentDateRangeOption.LAST_90_DAYS) {
      startIso = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString();
      endIso = now.toISOString();
    }

    return { startIso, endIso };
  }, [dateRange, customStartDate, customEndDate]);

  // Fetch Analytics
  const loadAnalytics = useCallback(async () => {
    setIsAnalyticsLoading(true);
    setAnalyticsError(null);
    try {
      const data = await adminPaymentService.fetchAnalytics(
        dateRange,
        customStartDate,
        customEndDate
      );
      setAnalytics(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load financial analytics';
      setAnalyticsError(msg);
    } finally {
      setIsAnalyticsLoading(false);
    }
  }, [dateRange, customStartDate, customEndDate]);

  // Fetch Transactions
  const loadTransactions = useCallback(async () => {
    setIsTransactionsLoading(true);
    setTransactionsError(null);
    try {
      const { startIso, endIso } = getDateIsoBounds();
      const res = await adminPaymentService.fetchTransactions({
        status: statusFilter,
        search: debouncedSearch,
        start_date: startIso,
        end_date: endIso,
        page: transactionsPage,
        limit: transactionsLimit,
      });
      setTransactions(res.items || []);
      setTransactionsTotal(res.total || 0);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load transactions';
      setTransactionsError(msg);
    } finally {
      setIsTransactionsLoading(false);
    }
  }, [statusFilter, debouncedSearch, getDateIsoBounds, transactionsPage, transactionsLimit]);

  // Fetch User Balances
  const loadUserBalances = useCallback(async () => {
    setIsUsersLoading(true);
    setUsersError(null);
    try {
      const res = await adminPaymentService.fetchUserBalances({
        search: debouncedUserSearch,
        page: usersPage,
        limit: usersLimit,
      });
      setUsers(res.items || []);
      setUsersTotal(res.total || 0);
      setTotalCreditsRemainingInApp(res.total_credits_remaining_in_app || 0);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load user balances';
      setUsersError(msg);
    } finally {
      setIsUsersLoading(false);
    }
  }, [debouncedUserSearch, usersPage, usersLimit]);

  // Initial & Dependency Load
  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  useEffect(() => {
    if (activeTab === AdminBillingViewTab.OVERVIEW_TRANSACTIONS) {
      loadTransactions();
    }
  }, [activeTab, loadTransactions]);

  useEffect(() => {
    if (activeTab === AdminBillingViewTab.USER_BALANCES) {
      loadUserBalances();
    }
  }, [activeTab, loadUserBalances]);

  // Refund Action
  const handleRefund = async (transactionId: string, reason: string): Promise<boolean> => {
    setIsRefunding(true);
    setRefundError(null);
    setRefundSuccess(null);
    try {
      const res = await adminPaymentService.refundTransaction(transactionId, reason);
      setRefundSuccess(res.message || 'Refund successfully processed');
      await Promise.all([loadTransactions(), loadAnalytics()]);
      if (selectedTx && selectedTx.id === transactionId) {
        setSelectedTx((prev) => (prev ? { ...prev, status: 'refunded', refund_reason: reason } : null));
      }
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to issue refund';
      setRefundError(msg);
      return false;
    } finally {
      setIsRefunding(false);
    }
  };

  const openTxDetails = (tx: AdminTransactionItem) => setSelectedTx(tx);
  const closeTxDetails = () => setSelectedTx(null);

  const refreshAll = useCallback(() => {
    loadAnalytics();
    if (activeTab === AdminBillingViewTab.OVERVIEW_TRANSACTIONS) {
      loadTransactions();
    } else {
      loadUserBalances();
    }
  }, [activeTab, loadAnalytics, loadTransactions, loadUserBalances]);

  return {
    // Navigation
    activeTab,
    setActiveTab,

    // Analytics & Date Range
    dateRange,
    setDateRange,
    customStartDate,
    customEndDate,
    setCustomStartDate,
    setCustomEndDate,
    applyCustomDateRange: () => {
      loadAnalytics();
      if (activeTab === AdminBillingViewTab.OVERVIEW_TRANSACTIONS) {
        loadTransactions();
      }
    },
    analytics,
    isAnalyticsLoading,
    analyticsError,
    reloadAnalytics: loadAnalytics,

    // Transactions
    transactions,
    transactionsTotal,
    transactionsPage,
    transactionsLimit,
    isTransactionsLoading,
    transactionsError,
    statusFilter,
    setStatusFilter,
    searchTerm,
    handleSearchChange,
    setTransactionsPage,
    reloadTransactions: loadTransactions,

    // Balances
    users,
    usersTotal,
    usersPage,
    usersLimit,
    isUsersLoading,
    usersError,
    userSearchTerm,
    handleUserSearchChange,
    setUsersPage,
    totalCreditsRemainingInApp,
    reloadUsers: loadUserBalances,

    // Modal & Details
    selectedTx,
    openTxDetails,
    closeTxDetails,

    // Refund
    isRefunding,
    refundError,
    refundSuccess,
    handleRefund,

    // Refresh
    refreshAll,
  };
};
