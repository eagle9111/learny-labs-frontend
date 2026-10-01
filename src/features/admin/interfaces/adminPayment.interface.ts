import { PaymentStatus, PaymentCurrency } from '@/features/payment/enums/payment.enums';

export enum AdminPaymentFilterStatus {
  ALL = 'all',
  PENDING = 'pending',
  SUCCESS = 'success',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

export enum AdminPaymentDateRangeOption {
  ALL_TIME = 'all',
  TODAY = 'today',
  LAST_7_DAYS = '7d',
  LAST_30_DAYS = '30d',
  LAST_90_DAYS = '90d',
  CUSTOM = 'custom',
}

export enum AdminBillingViewTab {
  OVERVIEW_TRANSACTIONS = 'transactions',
  USER_BALANCES = 'user_balances',
}

export enum AdminCreditActionType {
  ADD = 'add',
  DEDUCT = 'deduct',
}

export interface AdminPaymentAnalytics {
  start_date: string | null;
  end_date: string | null;
  total_money_collected_usd: number;
  total_transactions_count: number;
  successful_transactions_count: number;
  failed_transactions_count: number;
  refunded_transactions_count: number;
  total_refunded_amount_usd: number;
  total_credits_purchased: number;
  total_credits_transferred: number;
  total_credits_remaining_in_app: number;
  total_credits_spent_in_app: number;
}

export interface AdminTransactionItem {
  id: string;
  user_id: string;
  user_email: string | null;
  plan_id: string | null;
  plan_name: string | null;
  external_id: string;
  provider: string;
  amount: number;
  currency: string;
  status: PaymentStatus | string;
  credits: number;
  invoice: string | null;
  collect_url: string | null;
  payer_phone_number: string | null;
  ip_address: string | null;
  user_agent: string | null;
  callback_count?: number;
  error_code: string | null;
  error_message: string | null;
  refund_reason: string | null;
  settled_at: string | null;
  created_at: string;
  updated_at?: string;
}

export interface AdminTransactionListResponse {
  items: AdminTransactionItem[];
  total: number;
  page: number;
  limit: number;
}

export interface AdminTransactionQueryParams {
  status?: AdminPaymentFilterStatus | string;
  search?: string;
  user_id?: string;
  start_date?: string;
  end_date?: string;
  page?: number;
  limit?: number;
}

export interface AdminUserBalanceItem {
  user_id: string;
  email: string;
  full_name: string | null;
  role: string;
  credits: number;
  is_active: boolean;
  total_spent_usd: number;
  total_purchases_count: number;
}

export interface AdminUserBalancesResponse {
  items: AdminUserBalanceItem[];
  total: number;
  page: number;
  limit: number;
  total_credits_remaining_in_app: number;
}

export interface AdminUserBalancesQueryParams {
  search?: string;
  min_credits?: number;
  page?: number;
  limit?: number;
}

export interface AdminCreditAdjustmentRequest {
  amount: number;
  reason: string;
}

export interface AdminCreditAdjustmentResponse {
  user_id: string;
  user_email: string;
  amount_adjusted: number;
  previous_credits: number;
  new_credits: number;
  reason: string;
  adjusted_by: string;
  timestamp: string;
}

export interface AdminPaymentRefundRequest {
  refund_reason?: string;
}

export interface AdminPaymentRefundResponse {
  transaction_id: string;
  external_id: string;
  status: PaymentStatus;
  retrieved: boolean;
  message: string;
}

export interface WhishBalanceResponse {
  status: boolean;
  currency: PaymentCurrency | string;
  balance: number;
}
