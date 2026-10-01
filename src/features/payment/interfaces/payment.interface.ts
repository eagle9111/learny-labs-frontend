import {
  PaymentCurrency,
  PaymentProvider,
  PaymentStatus,
  CreditTransferDirection,
} from '../enums/payment.enums';

export interface UserFundsResponse {
  credits: number;
  session_minutes_estimate: string;
  mcq_questions_estimate: string;
  usd_value_estimate: string;
  total_spent_usd: number;
  total_purchases_count: number;
}

export interface WhishCheckoutRequest {
  plan_id: string;
  currency?: PaymentCurrency;
  custom_redirect_url?: string;
  idempotency_key?: string;
}

export interface WhishCheckoutResponse {
  checkout_url?: string;
  collect_url?: string;
  external_id: string;
  transaction_id: string;
  amount: number;
  currency: string;
  credits: number;
  expires_at?: string;
}

export interface PaymentReconcileResponse {
  transaction_id: string;
  external_id: string;
  status: PaymentStatus;
  credits: number;
  user_current_credits: number;
  message?: string;
  error_message?: string;
  reconciled_at?: string;
}

export interface PaymentTransactionItem {
  id: string;
  plan_name?: string | null;
  external_id: string;
  provider: PaymentProvider | string;
  amount: number;
  currency: PaymentCurrency | string;
  status: PaymentStatus | string;
  credits: number;
  invoice?: string | null;
  error_message?: string | null;
  settled_at?: string | null;
  created_at: string;
}

export interface PaymentHistoryResponse {
  items: PaymentTransactionItem[];
  total: number;
  page: number;
  limit: number;
  user_current_credits: number;
}

export interface TransferRecipientSearchItem {
  id: string;
  email: string;
  full_name: string | null;
  pic: string | null;
}

export interface CreditTransferRequest {
  recipient_id: string;
  credits: number;
  note?: string;
  idempotency_key?: string;
}

export interface CreditTransferResponse {
  transfer_id: string;
  sender_id: string;
  recipient_id: string;
  recipient_name: string | null;
  recipient_email: string;
  credits_transferred: number;
  sender_remaining_credits: number;
  note: string | null;
  created_at: string;
}

export interface CreditTransferHistoryItem {
  transfer_id: string;
  direction: CreditTransferDirection | string;
  other_user_name: string | null;
  other_user_email: string;
  credits: number;
  note: string | null;
  created_at: string;
}
