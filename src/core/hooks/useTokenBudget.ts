import { useState, useEffect, useCallback } from 'react';
import { getRequest } from '@/core/apis/api_helpers';
import { userTokenStorage } from '@/core/utils/tokenStorage';

export interface TokenBudgetInfo {
  used_tokens: number;
  daily_budget: number;
  percentage: number;
  is_locked: boolean;
}

export const getSecondsUntilLocalMidnight = (): number => {
  const now = new Date();
  const nextLocalMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0, 0, 0, 0
  );
  return Math.max(0, Math.floor((nextLocalMidnight.getTime() - now.getTime()) / 1000));
};

export const formatCountdown = (totalSeconds: number): string => {
  if (totalSeconds <= 0) return '00h 00m 00s';
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${hours.toString().padStart(2, '0')}h ${minutes.toString().padStart(2, '0')}m ${seconds.toString().padStart(2, '0')}s`;
};

export const useTokenBudget = () => {
  const [budgetInfo, setBudgetInfo] = useState<TokenBudgetInfo | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [secondsUntilReset, setSecondsUntilReset] = useState<number>(getSecondsUntilLocalMidnight());

  const fetchBudget = useCallback(async () => {
    const hasAuthToken = Boolean(
      userTokenStorage.get() ||
      (typeof document !== 'undefined' && document.cookie.includes('logged_in=true'))
    );

    if (!hasAuthToken) {
      setIsLoading(false);
      return;
    }
    try {
      const data = await getRequest<TokenBudgetInfo>('/auth/token-budget');
      if (data) {
        setBudgetInfo(data);
      }
    } catch {
      // Ignored for unauthenticated or network failure
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    
    const load = async () => {
      if (
        typeof window !== 'undefined' &&
        (window.location.pathname === '/login' ||
          window.location.pathname.startsWith('/admin'))
      ) {
        if (isMounted) setIsLoading(false);
        return;
      }

      const hasAuthToken = Boolean(
        userTokenStorage.get() ||
        (typeof document !== 'undefined' && document.cookie.includes('logged_in=true'))
      );

      if (!hasAuthToken) {
        if (isMounted) setIsLoading(false);
        return;
      }

      try {
        const data = await getRequest<TokenBudgetInfo>('/auth/token-budget');
        if (isMounted && data) {
          setBudgetInfo(data);
        }
      } catch {
        // Ignored for unauthenticated or network failure
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    load();
    const fetchInterval = setInterval(load, 60000);

    return () => {
      isMounted = false;
      clearInterval(fetchInterval);
    };
  }, []);

  // Update live countdown timer every second
  useEffect(() => {
    const timerInterval = setInterval(() => {
      setSecondsUntilReset(getSecondsUntilLocalMidnight());
    }, 1000);

    return () => clearInterval(timerInterval);
  }, []);

  const isLocked = budgetInfo?.is_locked ?? false;
  const resetCountdownFormatted = formatCountdown(secondsUntilReset);

  return {
    budgetInfo,
    isLocked,
    isLoading,
    refreshBudget: fetchBudget,
    secondsUntilReset,
    resetCountdownFormatted
  };
};
