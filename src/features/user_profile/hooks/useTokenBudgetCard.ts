import { useState } from 'react';
import { useTokenBudget } from '@/core/hooks/useTokenBudget';

export const useTokenBudgetCard = () => {
  const { budgetInfo, isLocked } = useTokenBudget();
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);

  const percentage = Math.min(100, Math.max(0, budgetInfo?.percentage ?? 0));
  const used = budgetInfo?.used_tokens ?? 0;
  const total = budgetInfo?.daily_budget ?? 4000000;
  const remaining = Math.max(0, total - used);

  const openInfoModal = () => setIsInfoModalOpen(true);
  const closeInfoModal = () => setIsInfoModalOpen(false);

  return {
    percentage,
    used,
    total,
    remaining,
    isLocked,
    isInfoModalOpen,
    openInfoModal,
    closeInfoModal,
  };
};
