import { create } from 'zustand';
import { getRequest } from '@/core/apis/api_helpers';
import { userTokenStorage } from '@/core/utils/tokenStorage';

export interface TokenBudgetInfo {
  used_tokens: number;
  daily_budget: number;
  percentage: number;
  is_locked: boolean;
}

interface TokenBudgetState {
  budgetInfo: TokenBudgetInfo | null;
  isLoading: boolean;
  hasFetched: boolean;
  fetchBudget: (force?: boolean) => Promise<TokenBudgetInfo | null>;
  setBudgetInfo: (info: TokenBudgetInfo | null) => void;
}

let activeFetchPromise: Promise<TokenBudgetInfo | null> | null = null;

export const useTokenBudgetStore = create<TokenBudgetState>((set, get) => ({
  budgetInfo: null,
  isLoading: false,
  hasFetched: false,

  setBudgetInfo: (info) => set({ budgetInfo: info }),

  fetchBudget: async (force = false): Promise<TokenBudgetInfo | null> => {
    // If a fetch is already in flight, reuse the promise to prevent duplicate requests
    if (activeFetchPromise && !force) {
      return activeFetchPromise;
    }

    if (
      typeof window !== 'undefined' &&
      (window.location.pathname === '/login' ||
        window.location.pathname.startsWith('/admin'))
    ) {
      set({ isLoading: false });
      return null;
    }

    const hasAuthToken = Boolean(
      userTokenStorage.get() ||
      (typeof document !== 'undefined' && document.cookie.includes('logged_in=true'))
    );

    if (!hasAuthToken) {
      set({ isLoading: false });
      return null;
    }

    if (!get().hasFetched) {
      set({ isLoading: true });
    }

    activeFetchPromise = (async () => {
      try {
        const data = await getRequest<TokenBudgetInfo>('/auth/token-budget');
        if (data) {
          set({ budgetInfo: data, isLoading: false, hasFetched: true });
          return data;
        }
        set({ isLoading: false, hasFetched: true });
        return null;
      } catch {
        set({ isLoading: false, hasFetched: true });
        return null;
      } finally {
        activeFetchPromise = null;
      }
    })();

    return activeFetchPromise;
  },
}));
