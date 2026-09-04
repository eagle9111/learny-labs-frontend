/**
 * Dynamic pricing calculation utility with gentle volume discounts for larger credit packages.
 * Base: 1 credit = 1 cent ($0.01).
 * Decreases slightly as credit tiers scale up.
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
    return { price: 0, effectiveCentsPerCredit: 1, discountPercent: 0 };
  }

  const discountPercent = getVolumeDiscountPercent(credits);
  const basePrice = credits * 0.01;
  const price = Math.round(basePrice * (1 - discountPercent / 100) * 100) / 100;
  const effectiveCentsPerCredit = (price / credits) * 100;

  return {
    price,
    effectiveCentsPerCredit,
    discountPercent,
  };
}
