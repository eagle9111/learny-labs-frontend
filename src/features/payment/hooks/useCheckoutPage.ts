'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/core/store/authStore';
import { paymentApi } from '@/core/apis/payment.api';
import { PaymentCurrency } from '@/features/payment/enums/payment.enums';
import { PricingPack, PricingPlanCategory } from '@/features/landing/types/pricing.types';
import { showAlert } from '@/core/shared/alert';

export const useCheckoutPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const planIdParam = searchParams.get('plan_id');

  const user = useAuthStore((state) => state.user);
  const isAuthChecking = useAuthStore((state) => (state as unknown as { isCheckingAuth?: boolean }).isCheckingAuth ?? false);

  const [allPacks, setAllPacks] = useState<PricingPack[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(planIdParam);
  const [isLoadingPlans, setIsLoadingPlans] = useState<boolean>(true);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Policy agreement states
  const [agreedTerms, setAgreedTerms] = useState<boolean>(false);
  const [agreedFulfillment, setAgreedFulfillment] = useState<boolean>(false);
  const [agreedWhish, setAgreedWhish] = useState<boolean>(false);

  // Redirect unauthenticated users
  useEffect(() => {
    if (!isAuthChecking && !user) {
      const redirectTarget = planIdParam ? `/checkout?plan_id=${planIdParam}` : '/checkout';
      router.push(`/login?redirect=${encodeURIComponent(redirectTarget)}`);
    }
  }, [user, isAuthChecking, planIdParam, router]);

  // Sync planIdParam with selectedPlanId state
  useEffect(() => {
    if (planIdParam) {
      setSelectedPlanId(planIdParam);
    }
  }, [planIdParam]);

  // Fetch available pricing packs
  useEffect(() => {
    let isMounted = true;

    const fetchPlans = async () => {
      try {
        setIsLoadingPlans(true);
        const data = await paymentApi.getPricingPlans();
        if (isMounted && Array.isArray(data) && data.length > 0) {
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
        }
      } catch (err: unknown) {
        console.warn('[Checkout] Failed to load pricing plans:', err);
      } finally {
        if (isMounted) {
          setIsLoadingPlans(false);
        }
      }
    };

    fetchPlans();

    return () => {
      isMounted = false;
    };
  }, []);

  // Compute currently selected plan
  const selectedPlan = useMemo(() => {
    if (!allPacks.length) return null;
    if (selectedPlanId) {
      const found = allPacks.find((p) => p.id === selectedPlanId);
      if (found) return found;
    }
    // Fallback to first user plan or popular pack
    return allPacks[0] || null;
  }, [allPacks, selectedPlanId]);

  const allAgreed = useMemo(() => {
    return agreedTerms;
  }, [agreedTerms]);

  const setAllAgreed = useCallback((val: boolean) => {
    setAgreedTerms(val);
  }, []);

  const toggleAllAgreed = useCallback(() => {
    setAgreedTerms((prev) => !prev);
  }, []);

  const handleSelectPlan = useCallback((plan: PricingPack) => {
    setSelectedPlanId(plan.id);
  }, []);

  const handleProceedPayment = useCallback(async () => {
    if (!selectedPlan) {
      showAlert.warning('Please select a credit pack to continue.');
      return;
    }

    if (!allAgreed) {
      showAlert.warning('Please accept the Terms of Service and Privacy Policy to proceed.');
      return;
    }

    try {
      setIsProcessing(true);
      const redirectUrl =
        typeof window !== 'undefined'
          ? `${window.location.origin}/sessions?payment=success`
          : undefined;

      const idempotencyKey = `whish_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

      const res = await paymentApi.checkoutWhish({
        plan_id: selectedPlan.id,
        currency: PaymentCurrency.USD,
        custom_redirect_url: redirectUrl,
        idempotency_key: idempotencyKey,
      });

      const paymentRedirectUrl = res?.collect_url || res?.checkout_url;
      if (paymentRedirectUrl) {
        window.location.href = paymentRedirectUrl;
      } else {
        throw new Error('No checkout URL received from payment gateway.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to initiate Whish checkout. Please try again.';
      showAlert.error(msg);
      setIsProcessing(false);
    }
  }, [selectedPlan, allAgreed]);

  return {
    user,
    allPacks,
    selectedPlan,
    isLoadingPlans,
    isProcessing,
    agreedTerms,
    setAgreedTerms,
    agreedFulfillment,
    setAgreedFulfillment,
    agreedWhish,
    setAgreedWhish,
    allAgreed,
    setAllAgreed,
    toggleAllAgreed,
    handleSelectPlan,
    handleProceedPayment,
    router,
  };
};
