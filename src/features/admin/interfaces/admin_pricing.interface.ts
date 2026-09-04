import { PricingPlanCategory } from '@/features/landing/types/pricing.types';

export { PricingPlanCategory };

export interface AdminPricingPlan {
  id: string;
  name: string;
  credits: number;
  price_usd: number;
  category: PricingPlanCategory;
  is_sale_active: boolean;
  sale_price_usd?: number | null;
  sale_discount_percent?: number | null;
  sale_start_date?: string | null;
  sale_end_date?: string | null;
  remaining_hours?: number | null;
  sale_duration_hours?: number | null;
  badge_text?: string | null;
  session_time_estimate?: string | null;
  mcq_estimate?: string | null;
  display_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CreatePricingPlanDto {
  name?: string;
  credits: number;
  price_usd: number;
  category?: PricingPlanCategory;
  is_sale_active?: boolean;
  sale_price_usd?: number | null;
  sale_duration_hours?: number | null;
  sale_discount_percent?: number | null;
  sale_start_date?: string | null;
  sale_end_date?: string | null;
  badge_text?: string | null;
  session_time_estimate?: string | null;
  mcq_estimate?: string | null;
  display_order?: number;
  is_active?: boolean;
}

export interface UpdatePricingPlanDto {
  name?: string;
  credits?: number;
  price_usd?: number;
  category?: PricingPlanCategory;
  is_sale_active?: boolean;
  sale_price_usd?: number | null;
  sale_duration_hours?: number | null;
  sale_discount_percent?: number | null;
  sale_start_date?: string | null;
  sale_end_date?: string | null;
  badge_text?: string | null;
  session_time_estimate?: string | null;
  mcq_estimate?: string | null;
  display_order?: number;
  is_active?: boolean;
}
