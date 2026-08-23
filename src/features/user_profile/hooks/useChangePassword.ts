import { useState } from 'react';
import { authService } from '@/features/auth/services/auth.service';
import axios from 'axios';

export const useChangePassword = () => {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const validate = () => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      return 'All fields are required.';
    }
    if (newPassword !== confirmPassword) {
      return 'New passwords do not match.';
    }
    if (newPassword.length < 8) {
      return 'New password must be at least 8 characters long.';
    }
    if (!/[A-Z]/.test(newPassword)) {
      return 'New password must contain at least one uppercase letter.';
    }
    if (!/[a-z]/.test(newPassword)) {
      return 'New password must contain at least one lowercase letter.';
    }
    if (!/[0-9]/.test(newPassword)) {
      return 'New password must contain at least one number.';
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(newPassword)) {
      return 'New password must contain at least one special character.';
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
      const res = await authService.changePassword({
        old_password: oldPassword,
        new_password: newPassword,
      });
      setSuccessMessage(res.message || 'Password changed successfully.');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.detail || 'Failed to change password');
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to change password. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return {
    oldPassword,
    setOldPassword,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    loading,
    error,
    successMessage,
    handleChangePassword,
  };
};
