export enum PaymentCurrency {
  USD = 'USD',
  LBP = 'LBP',
}

export enum PaymentProvider {
  WHISH = 'whish',
}

export enum PaymentStatus {
  PENDING = 'pending',
  SUCCESS = 'success',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

export enum CreditTransferDirection {
  SENT = 'sent',
  RECEIVED = 'received',
}

export enum PaymentPageTab {
  BUY = 'buy',
  TRANSFER = 'transfer',
  HISTORY = 'history',
}

export enum BillingModalTab {
  PURCHASES = 'purchases',
  TRANSFERS = 'transfers',
}

export enum TransferFilterType {
  ALL = 'all',
  SENT = 'sent',
  RECEIVED = 'received',
}
