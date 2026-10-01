import { create } from 'zustand';
import { paymentApi } from '@/core/apis/payment.api';
import { UserFundsResponse } from '../interfaces/payment.interface';
import { BillingModalTab } from '../enums/payment.enums';
import { useAuthStore } from '@/core/store/authStore';

interface PaymentState {
  funds: UserFundsResponse | null;
  isLoadingFunds: boolean;
  hasFetchedFunds: boolean;
  isBillingModalOpen: boolean;
  billingModalTab: BillingModalTab;
  fetchFunds: (force?: boolean) => Promise<UserFundsResponse | null>;
  setFunds: (funds: UserFundsResponse | null) => void;
  updateCredits: (newCredits: number) => void;
  openBillingModal: (initialTab?: BillingModalTab) => void;
  closeBillingModal: () => void;
  setBillingModalTab: (tab: BillingModalTab) => void;
}

export const usePaymentStore = create<PaymentState>((set, get) => ({
  funds: null,
  isLoadingFunds: false,
  hasFetchedFunds: false,
  isBillingModalOpen: false,
  billingModalTab: BillingModalTab.PURCHASES,

  openBillingModal: (initialTab = BillingModalTab.PURCHASES) =>
    set({ isBillingModalOpen: true, billingModalTab: initialTab }),
  closeBillingModal: () => set({ isBillingModalOpen: false }),
  setBillingModalTab: (tab: BillingModalTab) => set({ billingModalTab: tab }),

  setFunds: (funds) => set({ funds }),

  updateCredits: (newCredits: number) => {
    const currentFunds = get().funds;
    if (currentFunds) {
      set({
        funds: {
          ...currentFunds,
          credits: newCredits,
          session_minutes_estimate: `~${newCredits} Minutes Live Voice Tutoring`,
          mcq_questions_estimate: `~${(newCredits * 6).toLocaleString()} MCQ Questions`,
          usd_value_estimate: `$${(newCredits / 60.0).toFixed(2)} USD`,
        },
      });
    } else {
      set({
        funds: {
          credits: newCredits,
          session_minutes_estimate: `~${newCredits} Minutes Live Voice Tutoring`,
          mcq_questions_estimate: `~${(newCredits * 6).toLocaleString()} MCQ Questions`,
          usd_value_estimate: `$${(newCredits / 60.0).toFixed(2)} USD`,
          total_spent_usd: 0,
          total_purchases_count: 0,
        },
      });
    }

    // Also sync with authStore user if available
    const authUser = useAuthStore.getState().user;
    if (authUser) {
      useAuthStore.getState().setUser({
        ...authUser,
        credits: newCredits,
      });
    }
  },

  fetchFunds: async (force = false) => {
    if (!force && get().hasFetchedFunds && get().funds) {
      return get().funds;
    }

    try {
      set({ isLoadingFunds: true });
      const data = await paymentApi.getFunds();
      set({ funds: data, isLoadingFunds: false, hasFetchedFunds: true });

      // Update auth store user credits if available
      const authUser = useAuthStore.getState().user;
      if (authUser && authUser.credits !== data.credits) {
        useAuthStore.getState().setUser({
          ...authUser,
          credits: data.credits,
        });
      }

      return data;
    } catch {
      set({ isLoadingFunds: false });
      return null;
    }
  },
}));
