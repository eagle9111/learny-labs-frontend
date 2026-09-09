import { useState } from 'react';
import { authService } from '../services/auth.service';
import { extractErrorMessage } from '@/core/utils/errorUtils';

import { LoginResponse } from '../interfaces/auth.interface';

export const useOrgLogin = (onSuccess: (data?: LoginResponse) => void) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isBlocked, setIsBlocked] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    if (!email || !password) {
      setError('Please fill in all fields');
      setIsBlocked(false);
      return;
    }
    
    setError(null);
    setIsBlocked(false);
    setLoading(true);

    try {
      const res = await authService.loginWithJWT({ email, password });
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
        lower.includes('pending approval') ||
        lower.includes('blocked')
      ) {
        setIsBlocked(true);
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
    handleLogin,
  };
};
