'use client';

import { useState, useEffect, useMemo } from 'react';
import { getRequest } from '@/core/apis/api_helpers';
import {
  PricingPlanCategory,
  PricingPack,
  BackendPricingResponse,
} from '../types/pricing.types';

export { PricingPlanCategory };
export type { PricingPack };

export enum PricingFilterType {
  ALL = 'all',
  POPULAR = 'popular',
}

export interface PricingFilterTabConfig {
  key: PricingFilterType;
  label: string;
}

export const PRICING_FILTER_TABS: PricingFilterTabConfig[] = [
  {
    key: PricingFilterType.ALL,
    label: 'All Packs',
  },
  {
    key: PricingFilterType.POPULAR,
    label: 'Most Popular',
  },
];

export const usePricing = () => {
  const [activeFilter, setActiveFilter] = useState<PricingFilterType>(PricingFilterType.ALL);
  const [allPacks, setAllPacks] = useState<PricingPack[]>([]);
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
            category: item.category === PricingPlanCategory.ORG ? PricingPlanCategory.ORG : PricingPlanCategory.USERS,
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
          setAllPacks(transformed);
        } else if (isMounted) {
          setAllPacks([]);
        }
      } catch (err: unknown) {
        console.warn('[Pricing] Error fetching pricing plans:', err);
        if (isMounted) {
          setAllPacks([]);
        }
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

  const packs = useMemo(() => {
    const sorted = [...allPacks].sort((a, b) => (a.priceUsd ?? 0) - (b.priceUsd ?? 0));
    if (activeFilter === PricingFilterType.POPULAR) {
      return sorted.filter((p) => Boolean(p.badgeText) || p.credits >= 660);
    }
    return sorted;
  }, [allPacks, activeFilter]);

  return {
    packs,
    activeFilter,
    setActiveFilter,
    filterTabs: PRICING_FILTER_TABS,
    isLoading,
  };
};
