import { useState, useCallback, FormEvent, ChangeEvent } from 'react';
import { adminAuthService } from '../services/adminAuth.service';
import { useAdminAuthStore } from '../store/adminAuthStore';
import { showAlert } from '@/core/shared/alert';

interface ApiErrorResponse {
  status?: number;
  response?: {
    status?: number;
    data?: {
      detail?: unknown;
      error?: unknown;
    };
  };
}

export const useAdminLogin = () => {
  const setAdminUser = useAdminAuthStore((state) => state.setAdminUser);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleEmailChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    setErrorMessage(null);
  }, []);

  const handlePasswordChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    setErrorMessage(null);
  }, []);

  const toggleShowPassword = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const handleSubmit = useCallback(
    async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (isSubmitting) return;
      if (!email.trim() || !password.trim()) {
        setErrorMessage('Please enter your credentials.');
        return;
      }

      setIsSubmitting(true);
      setErrorMessage(null);

      try {
        const response = await adminAuthService.login({
          email: email.trim(),
          password,
        });

        setAdminUser(response.user);
        showAlert.success('Welcome to Learny Labs Admin Portal');

        const isSubdomain =
          typeof window !== 'undefined' &&
          (window.location.hostname.startsWith('admin.') ||
            window.location.hostname.startsWith('admin:'));

        if (isSubdomain) {
          window.location.href = '/overview';
        } else {
          window.location.href = '/admin/overview';
        }
      } catch (err: unknown) {
        setPassword('');
        
        let message = 'Invalid administrator credentials.';
        const apiErr = err as ApiErrorResponse;
        const statusCode = apiErr?.status || apiErr?.response?.status;
        
        if (statusCode === 429) {
          message = 'Too many attempts. Please try again later.';
        }
        
        setErrorMessage(message);
      } finally {
        setIsSubmitting(false);
      }
    },
    [email, password, setAdminUser]
  );

  return {
    email,
    password,
    showPassword,
    isSubmitting,
    errorMessage,
    handleEmailChange,
    handlePasswordChange,
    toggleShowPassword,
    handleSubmit,
  };
};
