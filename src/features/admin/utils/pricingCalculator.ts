/**
 * Dynamic pricing calculation utility with gentle volume discounts for larger credit packages.
 * Base: 60 credits = $1.00 USD.
 * 1 credit = 1 minute of live dashboard.
 * 25 credits = 150 MCQ questions (6 MCQs per credit).
 */

export interface DynamicPriceResult {
  price: number;
  effectiveCentsPerCredit: number;
  discountPercent: number;
}

export function getVolumeDiscountPercent(credits: number): number {
  if (credits < 200) return 0;
  if (credits < 300) return 2;
  if (credits < 500) return 3;
  if (credits < 750) return 5;
  if (credits < 1000) return 7;
  if (credits < 2000) return 8;
  if (credits < 3000) return 10;
  if (credits < 5000) return 12;
  if (credits < 10000) return 15;
  return 18;
}

export function calculateDynamicPrice(credits: number): DynamicPriceResult {
  if (!credits || credits <= 0) {
    return { price: 0, effectiveCentsPerCredit: 0, discountPercent: 0 };
  }

  const discountPercent = getVolumeDiscountPercent(credits);
  const basePrice = credits / 60;
  const price = Math.round(basePrice * (1 - discountPercent / 100) * 100) / 100;
  const effectiveCentsPerCredit = (price / credits) * 100;

  return {
    price,
    effectiveCentsPerCredit,
    discountPercent,
  };
}

export function calculateMcqCredits(questionCount: number): number {
  if (!questionCount || questionCount <= 0) return 0;
  return Math.ceil((questionCount * 25) / 150);
}

export function calculateDashboardCredits(minutes: number): number {
  if (!minutes || minutes <= 0) return 0;
  return Math.ceil(minutes);
}

