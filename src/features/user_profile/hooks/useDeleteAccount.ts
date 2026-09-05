import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/core/store/authStore';
import { authService } from '@/features/auth/services/auth.service';
import { showAlert } from '@/core/shared/alert';
import { clearCookie, getMainLoginUrl } from '@/core/utils/cookieUtils';
import axios from 'axios';

export const useDeleteAccount = () => {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isOrg = user?.role === 'org_owner';
  const isStudent = user?.role === 'student' && Boolean(user?.organization);
  const userEmail = user?.email || '';

  const openModal = () => {
    setInputValue('');
    setError(null);
    setIsOpen(true);
  };

  const closeModal = () => {
    setInputValue('');
    setError(null);
    setIsOpen(false);
  };

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) {
      setError(isOrg ? 'Password is required to confirm deletion' : 'Confirmation text is required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (isOrg) {
        await authService.deleteAccount({ password: inputValue });
      } else {
        await authService.deleteAccount({ confirm_text: inputValue.trim() });
      }

      closeModal();
      clearCookie('logged_in');
      setUser(null);
      showAlert.success('Account permanently deleted.');
      const loginUrl = getMainLoginUrl();
      if (loginUrl.startsWith('http://') || loginUrl.startsWith('https://')) {
        window.location.href = loginUrl;
      } else {
        router.replace(loginUrl);
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.detail || 'Failed to delete account.');
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to delete account. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return {
    isOpen,
    openModal,
    closeModal,
    inputValue,
    setInputValue,
    loading,
    error,
    isOrg,
    isStudent,
    userEmail,
    handleDelete,
  };
};
