export interface AdminPromoCode {
  id: string;
  code: string;
  credits: number;
  max_redemptions: number;
  redemption_count: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreatePromoCodeDto {
  code: string;
  credits: number;
  max_redemptions: number;
  is_active?: boolean;
}

export interface UpdatePromoCodeDto {
  code?: string;
  credits?: number;
  max_redemptions?: number;
  is_active?: boolean;
}

export interface AdminPromoCodeLimits {
  max_code_length: number;
  max_credits: number;
}
