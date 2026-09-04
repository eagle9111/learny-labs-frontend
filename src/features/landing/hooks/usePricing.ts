'use client';

import { useState, useEffect, useMemo } from 'react';
import { getRequest } from '@/core/apis/api_helpers';
import {
  PricingPlanCategory,
  PricingPack,
  BackendPricingResponse,
  PricingCategoryTabConfig,
} from '../types/pricing.types';

export { PricingPlanCategory };
export type { PricingPack };

export const PRICING_CATEGORY_TABS: PricingCategoryTabConfig[] = [
  {
    key: PricingPlanCategory.USERS,
    label: 'Users',
    badge: 'Users',
    subtitle: '',
    ctaText: 'Get Started',
    ctaHref: '/login',
  },
  /* {
    key: PricingPlanCategory.ORG,
    label: 'Organizations',
    badge: 'Org',
    subtitle: '',
    ctaText: 'Register Institution',
    ctaHref: '/org-register',
  }, */
];

export const usePricing = () => {
  const [activeCategory, setActiveCategory] = useState<PricingPlanCategory>(PricingPlanCategory.USERS);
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
    return allPacks
      .filter((p) => p.category === activeCategory)
      .sort((a, b) => (a.priceUsd ?? 0) - (b.priceUsd ?? 0));
  }, [allPacks, activeCategory]);

  const activeTabConfig = useMemo(() => {
    return (
      PRICING_CATEGORY_TABS.find((t) => t.key === activeCategory) ||
      PRICING_CATEGORY_TABS[0]
    );
  }, [activeCategory]);

  return {
    packs,
    activeCategory,
    setActiveCategory,
    activeTabConfig,
    categories: PRICING_CATEGORY_TABS,
    isLoading,
  };
};
