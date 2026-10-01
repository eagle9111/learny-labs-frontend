import { getRequest, postRequest } from '@/core/apis/api_helpers';
import { adminTokenStorage } from './adminAuth.api';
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
  AdminPaymentFilterStatus,
} from '@/features/admin/interfaces/adminPayment.interface';

export const adminPaymentApi = {
  getAnalytics: async (
    startDate?: string,
    endDate?: string
  ): Promise<AdminPaymentAnalytics> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;

    const query = new URLSearchParams();
    if (startDate) query.set('start_date', startDate);
    if (endDate) query.set('end_date', endDate);

    const queryString = query.toString();
    const url = `/admin/payments/analytics${queryString ? `?${queryString}` : ''}`;
    return await getRequest<AdminPaymentAnalytics>(url, config);
  },

  getTransactions: async (
    params?: AdminTransactionQueryParams
  ): Promise<AdminTransactionListResponse> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;

    const query = new URLSearchParams();
    if (params?.status && params.status !== AdminPaymentFilterStatus.ALL) {
      query.set('status', params.status);
    }
    if (params?.search && params.search.trim()) {
      query.set('search', params.search.trim());
    }
    if (params?.user_id) {
      query.set('user_id', params.user_id);
    }
    if (params?.start_date) {
      query.set('start_date', params.start_date);
    }
    if (params?.end_date) {
      query.set('end_date', params.end_date);
    }
    if (params?.page) {
      query.set('page', String(params.page));
    }
    if (params?.limit) {
      query.set('limit', String(params.limit));
    }

    const queryString = query.toString();
    const url = `/admin/payments/transactions${queryString ? `?${queryString}` : ''}`;
    return await getRequest<AdminTransactionListResponse>(url, config);
  },

  getUserBalances: async (
    params?: AdminUserBalancesQueryParams
  ): Promise<AdminUserBalancesResponse> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;

    const query = new URLSearchParams();
    if (params?.search && params.search.trim()) {
      query.set('search', params.search.trim());
    }
    if (params?.min_credits !== undefined && params.min_credits !== null) {
      query.set('min_credits', String(params.min_credits));
    }
    if (params?.page) {
      query.set('page', String(params.page));
    }
    if (params?.limit) {
      query.set('limit', String(params.limit));
    }

    const queryString = query.toString();
    const url = `/admin/payments/users-balances${queryString ? `?${queryString}` : ''}`;
    return await getRequest<AdminUserBalancesResponse>(url, config);
  },

  adjustUserCredits: async (
    userId: string,
    body: AdminCreditAdjustmentRequest
  ): Promise<AdminCreditAdjustmentResponse> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;

    return await postRequest<AdminCreditAdjustmentResponse>(
      `/admin/payments/users/${userId}/adjust-credits`,
      body,
      config
    );
  },

  refundTransaction: async (
    transactionId: string,
    refundReason?: string
  ): Promise<AdminPaymentRefundResponse> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;

    return await postRequest<AdminPaymentRefundResponse>(
      '/admin/payments/refund',
      {
        transaction_id: transactionId,
        refund_reason: refundReason || 'Admin initiated refund',
      },
      config
    );
  },

  getWhishBalance: async (): Promise<WhishBalanceResponse> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;

    return await getRequest<WhishBalanceResponse>('/admin/payments/whish/balance', config);
  },
};
