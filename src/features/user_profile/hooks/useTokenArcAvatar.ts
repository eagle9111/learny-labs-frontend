import { useState } from 'react';
import { useTokenBudget } from '@/core/hooks/useTokenBudget';

interface UseTokenArcAvatarProps {
  userPic?: string | null;
}

export const useTokenArcAvatar = ({ userPic }: UseTokenArcAvatarProps) => {
  const { budgetInfo, isLocked } = useTokenBudget();
  const [isHovered, setIsHovered] = useState(false);
  const [failedPic, setFailedPic] = useState<string | null>(null);

  const imgError = !!userPic && failedPic === userPic;

  const percentage = Math.min(100, Math.max(0, budgetInfo?.percentage ?? 0));
  const used = budgetInfo?.used_tokens ?? 0;
  const total = budgetInfo?.daily_budget ?? 4000000;

  // Arc ring math for 360° full circle wrapping around profile picture
  const r = 20;
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference * (1 - percentage / 100);

  const handleImageError = () => {
    setFailedPic(userPic || null);
  };

  return {
    isHovered,
    setIsHovered,
    imgError,
    handleImageError,
    percentage,
    used,
    total,
    isLocked,
    r,
    circumference,
    dashOffset,
  };
};
