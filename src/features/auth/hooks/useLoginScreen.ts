import { useState, useEffect } from 'react';
import { useAuthStore } from '@/core/store/authStore';
import { userTokenStorage } from '@/core/utils/tokenStorage';
import { setLoginCookie, extractRootDomain } from '@/core/utils/cookieUtils';
import { LoginResponse } from '../interfaces/auth.interface';

export type AuthMode = 'login' | 'register' | 'forgot';

export const useLoginScreen = () => {
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [isEmailOpen, setIsEmailOpen] = useState<boolean>(false);
  const user = useAuthStore((state) => state.user);
  const loading = useAuthStore((state) => state.loading);

  const handleSuccess = (loginData?: LoginResponse) => {
    if (typeof window === 'undefined') return;
    if (loginData?.access_token) {
      userTokenStorage.set(loginData.access_token, loginData.refresh_token || undefined);
      setLoginCookie('logged_in');
    }
    const hostname = window.location.hostname;
    const port = window.location.port ? `:${window.location.port}` : '';
    const refreshToken = loginData?.refresh_token || userTokenStorage.getRefreshToken();
    const syncParam = refreshToken ? `?auth_sync=${encodeURIComponent(refreshToken)}` : '';

    if (hostname.startsWith('workspace.')) {
      window.location.href = '/sessions';
      return;
    }

    if (hostname.includes('localhost')) {
      window.location.href = `${window.location.protocol}//workspace.localhost${port}/sessions${syncParam}`;
      return;
    }

    const rootDomain = extractRootDomain(hostname);
    if (rootDomain) {
      window.location.href = `${window.location.protocol}//workspace.${rootDomain}${port}/sessions${syncParam}`;
      return;
    }

    window.location.href = `/sessions${syncParam}`;
  };

  const handleOpenEmailLogin = () => {
    setAuthMode('login');
    setIsEmailOpen(true);
  };

  const handleBackToOptions = () => {
    setAuthMode('login');
    setIsEmailOpen(false);
  };

  const handleSwitchToRegister = () => {
    setAuthMode('register');
    setIsEmailOpen(true);
  };

  const handleSwitchToLogin = () => {
    setAuthMode('login');
    setIsEmailOpen(true);
  };

  const handleSwitchToForgot = () => {
    setAuthMode('forgot');
    setIsEmailOpen(true);
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('logged_out') === 'true') {
        userTokenStorage.remove();
        return;
      }
      const hasToken = Boolean(userTokenStorage.get() || userTokenStorage.getRefreshToken());
      if (user || hasToken) {
        handleSuccess();
        return;
      }
      if (urlParams.get('mode') === 'register') {
        setAuthMode('register');
        setIsEmailOpen(true);
      }
    }
  }, [user]);

  return {
    authMode,
    setAuthMode,
    isEmailOpen,
    setIsEmailOpen,
    handleSuccess,
    handleOpenEmailLogin,
    handleBackToOptions,
    handleSwitchToRegister,
    handleSwitchToLogin,
    handleSwitchToForgot,
  };
};
