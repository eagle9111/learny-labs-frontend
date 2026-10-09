export interface PromoCodeRedeemRequest {
  code: string;
}

export interface PromoCodeRedeemResponse {
  code: string;
  credits_awarded: number;
  new_balance: number;
  transaction_id: string;
}
