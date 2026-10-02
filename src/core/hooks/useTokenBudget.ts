import { useState, useEffect, useCallback } from 'react';
import { useTokenBudgetStore, TokenBudgetInfo } from '@/core/store/tokenBudgetStore';

export type { TokenBudgetInfo };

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
  const budgetInfo = useTokenBudgetStore((state) => state.budgetInfo);
  const isLoading = useTokenBudgetStore((state) => state.isLoading);
  const fetchBudget = useTokenBudgetStore((state) => state.fetchBudget);
  const hasFetched = useTokenBudgetStore((state) => state.hasFetched);

  const [secondsUntilReset, setSecondsUntilReset] = useState<number>(getSecondsUntilLocalMidnight());

  useEffect(() => {
    if (!hasFetched) {
      fetchBudget().catch(() => {});
    }
  }, [hasFetched, fetchBudget]);

  // Update live countdown timer every second
  useEffect(() => {
    const timerInterval = setInterval(() => {
      setSecondsUntilReset(getSecondsUntilLocalMidnight());
    }, 1000);

    return () => clearInterval(timerInterval);
  }, []);

  const refreshBudget = useCallback(() => {
    return fetchBudget(true);
  }, [fetchBudget]);

  const isLocked = budgetInfo?.is_locked ?? false;
  const resetCountdownFormatted = formatCountdown(secondsUntilReset);

  return {
    budgetInfo,
    isLocked,
    isLoading,
    refreshBudget,
    secondsUntilReset,
    resetCountdownFormatted,
  };
};

