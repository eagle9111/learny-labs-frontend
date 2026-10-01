'use client';

import { useState, useEffect, useCallback } from 'react';
import { getRequest } from '@/core/apis/api_helpers';
import { paymentApi } from '@/core/apis/payment.api';
import { usePaymentStore } from '../store/paymentStore';
import { showAlert } from '@/core/shared/alert';
import {
  BackendPricingResponse,
  PricingPack,
  PricingPlanCategory,
} from '@/features/landing/types/pricing.types';
import { PaymentCurrency } from '../enums/payment.enums';

export const usePaymentCheckout = () => {
  const [plans, setPlans] = useState<PricingPack[]>([]);
  const [isLoadingPlans, setIsLoadingPlans] = useState<boolean>(true);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [isCheckingOut, setIsCheckingOut] = useState<boolean>(false);
  const updateCredits = usePaymentStore((state) => state.updateCredits);
  const fetchFunds = usePaymentStore((state) => state.fetchFunds);

  // Fetch active plans from backend
  const loadPlans = useCallback(async () => {
    try {
      setIsLoadingPlans(true);
      const data = await getRequest<BackendPricingResponse[]>('/pricing');
      if (Array.isArray(data) && data.length > 0) {
        const transformed: PricingPack[] = data
          .filter((p) => p.category === PricingPlanCategory.USERS || !p.category)
          .map((item) => ({
            id: item.id,
            name: item.name,
            credits: item.credits,
            price: item.price,
            priceUsd: item.price_usd,
            category: PricingPlanCategory.USERS,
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
          }))
          .sort((a, b) => (a.priceUsd ?? 0) - (b.priceUsd ?? 0));

        setPlans(transformed);
        if (transformed.length > 0 && !selectedPlanId) {
          // Select middle or popular plan by default, or the first
          const defaultPlan = transformed.find((p) => p.isSaleActive) || transformed[0];
          setSelectedPlanId(defaultPlan.id);
        }
      } else {
        setPlans([]);
      }
    } catch {
      setPlans([]);
    } finally {
      setIsLoadingPlans(false);
    }
  }, [selectedPlanId]);

  useEffect(() => {
    loadPlans().catch(() => {});
  }, [loadPlans]);

  // Initiate Whish checkout
  const handleInitiateCheckout = async (planIdOverride?: string) => {
    const planId = planIdOverride || selectedPlanId;
    if (!planId) {
      showAlert.warning('Please select a credit pack to continue to checkout.');
      return;
    }

    try {
      setIsCheckingOut(true);
      const redirectUrl = typeof window !== 'undefined'
        ? `${window.location.origin}/payment?status=checkout_return`
        : undefined;

      const idempotencyKey = `whish_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

      const response = await paymentApi.checkoutWhish({
        plan_id: planId,
        currency: PaymentCurrency.USD,
        custom_redirect_url: redirectUrl,
        idempotency_key: idempotencyKey,
      });

      const paymentRedirectUrl = response?.collect_url || response?.checkout_url;
      if (paymentRedirectUrl) {
        // Redirect to Whish Pay collection portal
        window.location.href = paymentRedirectUrl;
      } else {
        throw new Error('Checkout session could not be established.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to initiate Whish payment checkout.';
      showAlert.error(msg);
    } finally {
      setIsCheckingOut(false);
    }
  };

  // Reconcile status after returning from payment gateway
  const reconcileTransaction = async (transactionId: string) => {
    try {
      const result = await paymentApi.reconcileStatus(transactionId);
      if (result.status === 'success') {
        showAlert.success(`Your account has been credited with ${result.credits.toLocaleString()} study credits.`);
        updateCredits(result.user_current_credits);
        fetchFunds(true).catch(() => {});
      }
      return result;
    } catch {
      return null;
    }
  };

  const selectedPlan = plans.find((p) => p.id === selectedPlanId) || null;

  return {
    plans,
    isLoadingPlans,
    selectedPlanId,
    selectedPlan,
    setSelectedPlanId,
    isCheckingOut,
    handleInitiateCheckout,
    reconcileTransaction,
    refreshPlans: loadPlans,
  };
};
