'use client';

import { useState, useEffect } from 'react';
import { getRequest } from '@/core/apis/api_helpers';

export interface PricingPack {
  id: string;
  name?: string;
  credits: number;
  price: string;
  priceUsd?: number;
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

interface BackendPricingResponse {
  id: string;
  name: string;
  credits: number;
  price: string;
  price_usd: number;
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

export const DEFAULT_PRICING_PACKS: PricingPack[] = [
  {
    id: 'pack_100',
    name: 'Starter Pack',
    credits: 100,
    price: '$1.50',
    priceUsd: 1.50,
    isSaleActive: false,
    sessionTime: '~1 Hour 40 Mins Live Session',
    mcqQuestions: '~900 MCQ Questions',
    displayOrder: 0,
  },
  {
    id: 'pack_300',
    name: 'Popular Pack',
    credits: 300,
    price: '$3.50',
    priceUsd: 3.50,
    isSaleActive: false,
    sessionTime: '~5 Hours Live Session',
    mcqQuestions: '~2,700 MCQ Questions',
    displayOrder: 1,
  },
  {
    id: 'pack_750',
    name: 'Pro Pack',
    credits: 750,
    price: '$7.50',
    priceUsd: 7.50,
    isSaleActive: false,
    sessionTime: '~12.5 Hours Live Session',
    mcqQuestions: '~6,750 MCQ Questions',
    displayOrder: 2,
  },
  {
    id: 'pack_1250',
    name: 'Master Pack',
    credits: 1250,
    price: '$12',
    priceUsd: 12.00,
    isSaleActive: false,
    sessionTime: '~20 Hours Live Session',
    mcqQuestions: '~11,250 MCQ Questions',
    displayOrder: 3,
  },
];

export const usePricing = () => {
  const [packs, setPacks] = useState<PricingPack[]>(DEFAULT_PRICING_PACKS);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    async function fetchPricing() {
      try {
        const data = await getRequest<BackendPricingResponse[]>('/pricing');
        if (isMounted && data && Array.isArray(data) && data.length > 0) {
          const transformed: PricingPack[] = data.map((item) => ({
            id: item.id,
            name: item.name,
            credits: item.credits,
            price: item.price,
            priceUsd: item.price_usd,
            isSaleActive: item.is_sale_active,
            salePrice: item.sale_price,
            salePriceUsd: item.sale_price_usd,
            saleDiscountPercent: item.sale_discount_percent,
            saleEndDate: item.sale_end_date,
            remainingHours: item.remaining_hours,
            badgeText: item.badge_text,
            sessionTime: item.session_time,
            mcqQuestions: item.mcq_questions,
            displayOrder: item.display_order,
          }));
          setPacks(transformed);
        }
      } catch (err: unknown) {
        // Fall back gracefully to default pricing packs
        console.warn('[Pricing] Using default pricing packs due to fetch error:', err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    fetchPricing();

    return () => {
      isMounted = false;
    };
  }, []);

  return { packs, isLoading };
};
