import { adminPaymentApi } from '@/core/apis/adminPayment.api';
import {
  AdminPaymentAnalytics,
  AdminTransactionListResponse,
  AdminTransactionQueryParams,
  AdminUserBalancesResponse,
  AdminUserBalancesQueryParams,
  AdminCreditAdjustmentRequest,
  AdminCreditAdjustmentResponse,
  AdminPaymentRefundResponse,
  WhishBalanceResponse,
  AdminPaymentDateRangeOption,
} from '../interfaces/adminPayment.interface';

export const adminPaymentService = {
  fetchAnalytics: async (
    dateRange: AdminPaymentDateRangeOption,
    customStartDate?: string,
    customEndDate?: string
  ): Promise<AdminPaymentAnalytics> => {
    let startDate: string | undefined;
    let endDate: string | undefined;

    const now = new Date();
    if (dateRange === AdminPaymentDateRangeOption.CUSTOM) {
      if (customStartDate) {
        startDate = new Date(customStartDate + 'T00:00:00Z').toISOString();
      }
      if (customEndDate) {
        endDate = new Date(customEndDate + 'T23:59:59Z').toISOString();
      }
    } else if (dateRange === AdminPaymentDateRangeOption.TODAY) {
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
      startDate = todayStart.toISOString();
      endDate = now.toISOString();
    } else if (dateRange === AdminPaymentDateRangeOption.LAST_7_DAYS) {
      const d7 = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      startDate = d7.toISOString();
      endDate = now.toISOString();
    } else if (dateRange === AdminPaymentDateRangeOption.LAST_30_DAYS) {
      const d30 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      startDate = d30.toISOString();
      endDate = now.toISOString();
    } else if (dateRange === AdminPaymentDateRangeOption.LAST_90_DAYS) {
      const d90 = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      startDate = d90.toISOString();
      endDate = now.toISOString();
    }

    return await adminPaymentApi.getAnalytics(startDate, endDate);
  },

  fetchTransactions: async (
    params?: AdminTransactionQueryParams
  ): Promise<AdminTransactionListResponse> => {
    return await adminPaymentApi.getTransactions(params);
  },

  fetchUserBalances: async (
    params?: AdminUserBalancesQueryParams
  ): Promise<AdminUserBalancesResponse> => {
    return await adminPaymentApi.getUserBalances(params);
  },

  adjustCredits: async (
    userId: string,
    request: AdminCreditAdjustmentRequest
  ): Promise<AdminCreditAdjustmentResponse> => {
    return await adminPaymentApi.adjustUserCredits(userId, request);
  },

  refundTransaction: async (
    transactionId: string,
    reason?: string
  ): Promise<AdminPaymentRefundResponse> => {
    return await adminPaymentApi.refundTransaction(transactionId, reason);
  },

  fetchWhishBalance: async (): Promise<WhishBalanceResponse> => {
    return await adminPaymentApi.getWhishBalance();
  },
};
