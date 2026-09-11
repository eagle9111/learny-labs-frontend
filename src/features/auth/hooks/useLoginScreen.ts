import { useState, useEffect } from 'react';
import { useAuthStore } from '@/core/store/authStore';
import { userTokenStorage } from '@/core/utils/tokenStorage';
import { setLoginCookie, extractRootDomain, clearAllAuthCookies, appendConsentParam } from '@/core/utils/cookieUtils';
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

    if (hostname.startsWith('workspace.')) {
      window.location.href = '/sessions';
      return;
    }

    if (hostname === 'localhost' || hostname.endsWith('.localhost')) {
      window.location.href = '/sessions';
      return;
    }

    if (hostname === 'lvh.me' || hostname.endsWith('.lvh.me')) {
      window.location.href = appendConsentParam(`${window.location.protocol}//workspace.lvh.me${port}/sessions`);
      return;
    }

    if (hostname.endsWith('learny-labs.com')) {
      window.location.href = appendConsentParam(`${window.location.protocol}//workspace.learny-labs.com${port}/sessions`);
      return;
    }

    window.location.href = '/sessions';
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
      if (urlParams.has('logged_out')) {
        const url = new URL(window.location.href);
        url.searchParams.delete('logged_out');
        window.history.replaceState({}, '', url.pathname + (url.search ? url.search : ''));
      }

      if (loading) return;

      if (user) {
        handleSuccess();
        return;
      }

      if (urlParams.get('mode') === 'register') {
        setAuthMode('register');
        setIsEmailOpen(true);
      }
    }
  }, [user, loading]);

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
