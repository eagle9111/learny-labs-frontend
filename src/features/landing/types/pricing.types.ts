export enum PricingPlanCategory {
  USERS = 'users',
  ORG = 'org',
}

export interface PricingPack {
  id: string;
  name?: string;
  credits: number;
  price: string;
  priceUsd?: number;
  category: PricingPlanCategory;
  isSaleActive?: boolean;
  salePrice?: string | null;
  salePriceUsd?: number | null;
  saleDiscountPercent?: number | null;
  saleEndDate?: string | null;
  remainingHours?: number | null;
  badgeText?: string | null;
  sessionTime: string;
  mcqQuestions: string;
  displayOrder?: number;
}

export interface BackendPricingResponse {
  id: string;
  name: string;
  credits: number;
  price: string;
  price_usd: number;
  category: string;
  is_sale_active: boolean;
  sale_price?: string | null;
  sale_price_usd?: number | null;
  sale_discount_percent?: number | null;
  sale_end_date?: string | null;
  remaining_hours?: number | null;
  badge_text?: string | null;
  session_time: string;
  mcq_questions: string;
  display_order: number;
}

export interface PricingCategoryTabConfig {
  key: PricingPlanCategory;
  label: string;
  badge: string;
  subtitle: string;
  ctaText: string;
  ctaHref: string;
}
