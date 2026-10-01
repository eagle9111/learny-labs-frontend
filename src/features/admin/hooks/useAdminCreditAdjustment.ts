'use client';

import { useState, useCallback, useMemo } from 'react';
import { adminPaymentService } from '../services/adminPayment.service';
import {
  AdminUserBalanceItem,
  AdminCreditActionType,
  AdminCreditAdjustmentResponse,
} from '../interfaces/adminPayment.interface';

export const useAdminCreditAdjustment = (onSuccess?: () => void) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [targetUser, setTargetUser] = useState<AdminUserBalanceItem | null>(null);
  const [actionType, setActionType] = useState<AdminCreditActionType>(
    AdminCreditActionType.ADD
  );
  const [amountStr, setAmountStr] = useState<string>('50');
  const [reasonStr, setReasonStr] = useState<string>('');
  const [isConfirmChecked, setIsConfirmChecked] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastAdjustment, setLastAdjustment] =
    useState<AdminCreditAdjustmentResponse | null>(null);

  const openAdjustmentModal = useCallback((user: AdminUserBalanceItem) => {
    setTargetUser(user);
    setActionType(AdminCreditActionType.ADD);
    setAmountStr('50');
    setReasonStr('');
    setIsConfirmChecked(false);
    setErrorMessage(null);
    setLastAdjustment(null);
    setIsOpen(true);
  }, []);

  const closeAdjustmentModal = useCallback(() => {
    if (isSubmitting) return; // Prevent closing while transaction is in flight
    setIsOpen(false);
    setErrorMessage(null);
  }, [isSubmitting]);

  const parsedAmount = useMemo(() => {
    const parsed = parseInt(amountStr, 10);
    return isNaN(parsed) || parsed < 1 ? 0 : parsed;
  }, [amountStr]);

  const currentBalance = targetUser?.credits ?? 0;

  const calculatedNewBalance = useMemo(() => {
    if (actionType === AdminCreditActionType.ADD) {
      return currentBalance + parsedAmount;
    } else {
      return Math.max(0, currentBalance - parsedAmount);
    }
  }, [actionType, currentBalance, parsedAmount]);

  const validationError = useMemo(() => {
    if (!targetUser) return 'No user selected';
    if (!parsedAmount || parsedAmount < 1) {
      return 'Credit amount must be at least 1 credit.';
    }
    if (parsedAmount > 1000000) {
      return 'Credit amount cannot exceed 1,000,000 per single adjustment.';
    }
    if (actionType === AdminCreditActionType.DEDUCT && parsedAmount > currentBalance) {
      return `Cannot deduct ${parsedAmount} credits: user only has ${currentBalance} credits.`;
    }
    if (!reasonStr.trim() || reasonStr.trim().length < 3) {
      return 'Audit reason is required (minimum 3 characters).';
    }
    if (!isConfirmChecked) {
      return 'Please check the confirmation box to authorize this balance modification.';
    }
    return null;
  }, [targetUser, parsedAmount, actionType, currentBalance, reasonStr, isConfirmChecked]);

  const isValid = validationError === null;

  const applyPreset = useCallback((preset: number) => {
    setAmountStr(String(preset));
  }, []);

  const submitAdjustment = useCallback(async (): Promise<boolean> => {
    if (!targetUser || !isValid || isSubmitting) return false;

    setIsSubmitting(true);
    setErrorMessage(null);

    const signedAmount =
      actionType === AdminCreditActionType.ADD ? parsedAmount : -parsedAmount;

    try {
      const response = await adminPaymentService.adjustCredits(targetUser.user_id, {
        amount: signedAmount,
        reason: reasonStr.trim(),
      });

      setLastAdjustment(response);
      setIsOpen(false);
      if (onSuccess) {
        onSuccess();
      }
      return true;
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Failed to adjust user credits. Please try again.';
      setErrorMessage(msg);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, [targetUser, isValid, isSubmitting, actionType, parsedAmount, reasonStr, onSuccess]);

  return {
    isOpen,
    targetUser,
    actionType,
    amountStr,
    parsedAmount,
    reasonStr,
    isConfirmChecked,
    isSubmitting,
    errorMessage,
    validationError,
    isValid,
    currentBalance,
    calculatedNewBalance,
    lastAdjustment,
    openAdjustmentModal,
    closeAdjustmentModal,
    setActionType,
    setAmountStr,
    setReasonStr,
    setIsConfirmChecked,
    applyPreset,
    submitAdjustment,
  };
};
