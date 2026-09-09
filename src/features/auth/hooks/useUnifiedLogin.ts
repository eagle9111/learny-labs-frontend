import { useState } from 'react';
import { authService } from '../services/auth.service';
import { extractErrorMessage } from '@/core/utils/errorUtils';

import { LoginResponse } from '../interfaces/auth.interface';

export const useUnifiedLogin = (onSuccess: (data?: LoginResponse) => void) => {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isBlocked, setIsBlocked] = useState<boolean>(false);
  const [isStudentBlocked, setIsStudentBlocked] = useState<boolean>(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    if (!email.trim() || !password) {
      setError('Please fill in all fields');
      setIsBlocked(false);
      return;
    }

    setError(null);
    setIsBlocked(false);
    setIsStudentBlocked(false);
    setLoading(true);

    try {
      const res = await authService.loginWithJWT({
        email: email.trim().toLowerCase(),
        password,
      });
      onSuccess(res);
    } catch (err: unknown) {
      const detailMsg = extractErrorMessage(err, 'Invalid email or password');
      let status = 0;

      if (err && typeof err === 'object' && 'status' in err) {
        status = (err as { status: number }).status;
      }

      setError(detailMsg);
      const lower = detailMsg.toLowerCase();
      if (
        status === 403 ||
        lower.includes('disabled') ||
        lower.includes('deactivated') ||
        lower.includes('capacity') ||
        lower.includes('pending administrator approval') ||
        lower.includes('blocked')
      ) {
        setIsBlocked(true);
        if (lower.includes('student')) {
          setIsStudentBlocked(true);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return {
    email,
    setEmail,
    password,
    setPassword,
    loading,
    error,
    isBlocked,
    isStudentBlocked,
    handleLogin,
  };
};
