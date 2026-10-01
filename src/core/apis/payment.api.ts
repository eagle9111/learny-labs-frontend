import { getRequest, postRequest } from '@/core/apis/api_helpers';
import {
  UserFundsResponse,
  WhishCheckoutRequest,
  WhishCheckoutResponse,
  PaymentReconcileResponse,
  PaymentHistoryResponse,
  TransferRecipientSearchItem,
  CreditTransferRequest,
  CreditTransferResponse,
  CreditTransferHistoryItem,
} from '@/features/payment/interfaces/payment.interface';

import { BackendPricingResponse } from '@/features/landing/types/pricing.types';

export const paymentApi = {
  getPricingPlans: async (): Promise<BackendPricingResponse[]> => {
    return await getRequest<BackendPricingResponse[]>('/pricing');
  },

  getFunds: async (): Promise<UserFundsResponse> => {
    return await getRequest<UserFundsResponse>('/payments/funds');
  },

  checkoutWhish: async (payload: WhishCheckoutRequest): Promise<WhishCheckoutResponse> => {
    return await postRequest<WhishCheckoutResponse, WhishCheckoutRequest>(
      '/payments/whish/checkout',
      payload
    );
  },

  reconcileStatus: async (transactionId: string): Promise<PaymentReconcileResponse> => {
    return await getRequest<PaymentReconcileResponse>(`/payments/${transactionId}/status`);
  },

  getPaymentHistory: async (page = 1, limit = 20): Promise<PaymentHistoryResponse> => {
    return await getRequest<PaymentHistoryResponse>(`/payments/history?page=${page}&limit=${limit}`);
  },

  searchTransferRecipients: async (query: string, limit = 15): Promise<TransferRecipientSearchItem[]> => {
    return await getRequest<TransferRecipientSearchItem[]>(
      `/payments/transfer/search-users?q=${encodeURIComponent(query)}&limit=${limit}`
    );
  },

  transferCredits: async (payload: CreditTransferRequest): Promise<CreditTransferResponse> => {
    return await postRequest<CreditTransferResponse, CreditTransferRequest>(
      '/payments/transfer',
      payload
    );
  },

  getTransferHistory: async (limit = 50): Promise<CreditTransferHistoryItem[]> => {
    return await getRequest<CreditTransferHistoryItem[]>(`/payments/transfer/history?limit=${limit}`);
  },

  calculateQuizCost: async (payload: {
    question_count: number;
    has_session?: boolean;
    has_document?: boolean;
  }): Promise<{
    question_count: number;
    base_credits: number;
    session_extra_credits: number;
    document_extra_credits: number;
    total_credits: number;
    user_credits?: number;
    has_sufficient_credits?: boolean;
  }> => {
    return await postRequest('/pricing/calculate-quiz', payload);
  },

  calculateSessionCost: async (payload: {
    duration_minutes: number;
  }): Promise<{
    duration_minutes: number;
    total_credits: number;
    user_credits?: number;
    has_sufficient_credits?: boolean;
  }> => {
    return await postRequest('/pricing/calculate-session', payload);
  },
};

