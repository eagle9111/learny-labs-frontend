'use client';

import { useState } from 'react';
import { authService } from '@/features/auth/services/auth.service';
import { accountSecurityService } from '../services/account_security.service';
import { extractErrorMessage } from '@/core/utils/errorUtils';
import { checkPasswordRules, PasswordValidationResult } from '@/core/utils/passwordValidation';

export interface UseChangePasswordOptions {
  hasPassword?: boolean;
  onSuccess?: () => void;
}

export const useChangePassword = (options?: UseChangePasswordOptions) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [oldPassword, setOldPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showOldPassword, setShowOldPassword] = useState<boolean>(false);
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const hasPassword = options?.hasPassword ?? true;
  const passwordValidation: PasswordValidationResult = checkPasswordRules(newPassword);
  const passwordsMatch = !confirmPassword || newPassword === confirmPassword;

  const resetForm = () => {
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowOldPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setError(null);
    setSuccessMessage(null);
  };

  const handleOpen = () => {
    resetForm();
    setIsOpen(true);
  };

  const handleClose = () => {
    resetForm();
    setIsOpen(false);
  };

  const validate = (): string | null => {
    if (hasPassword && !oldPassword.trim()) {
      return 'Please enter your current password.';
    }
    if (!newPassword) {
      return 'Please enter a new password.';
    }
    if (!confirmPassword) {
      return 'Please confirm your new password.';
    }
    if (newPassword !== confirmPassword) {
      return 'New passwords do not match.';
    }
    if (!passwordValidation.isValid) {
      return passwordValidation.errorMessage || 'New password does not meet security requirements.';
    }
    return null;
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setSuccessMessage(null);
    setLoading(true);

    try {
      if (hasPassword) {
        const res = await authService.changePassword({
          old_password: oldPassword,
          new_password: newPassword,
        });
        setSuccessMessage(res.message || 'Password changed successfully.');
      } else {
        const res = await accountSecurityService.setPassword({
          new_password: newPassword,
        });
        setSuccessMessage(res.message || 'Password configured successfully.');
      }

      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setShowOldPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);

      if (options?.onSuccess) {
        options.onSuccess();
      }
    } catch (err: unknown) {
      setError(extractErrorMessage(err, 'Failed to update password. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return {
    isOpen,
    setIsOpen,
    handleOpen,
    handleClose,
    oldPassword,
    setOldPassword,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    showOldPassword,
    setShowOldPassword,
    showNewPassword,
    setShowNewPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    passwordValidation,
    passwordsMatch,
    loading,
    error,
    setError,
    successMessage,
    setSuccessMessage,
    resetForm,
    handleChangePassword,
  };
};
