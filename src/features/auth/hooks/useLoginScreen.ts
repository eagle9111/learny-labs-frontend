import { useState, useEffect } from 'react';
import { useAuthStore } from '@/core/store/authStore';
import { userTokenStorage } from '@/core/utils/tokenStorage';
import { setLoginCookie } from '@/core/utils/cookieUtils';
import { LoginResponse } from '../interfaces/auth.interface';

export type AuthMode = 'login' | 'org_register' | 'forgot';

export const useLoginScreen = () => {
  const [authMode, setAuthMode] = useState<AuthMode>('login');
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

    if (hostname.includes('localhost') && !hostname.startsWith('workspace.')) {
      window.location.href = `${window.location.protocol}//workspace.localhost${port}/sessions${syncParam}`;
      return;
    }
    if (hostname.includes('learny-labs.com') && !hostname.startsWith('workspace.')) {
      window.location.href = `https://workspace.learny-labs.com/sessions${syncParam}`;
      return;
    }
    window.location.href = `/sessions${syncParam}`;
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('logged_out') === 'true') {
        userTokenStorage.remove();
      }
    }
  }, []);


  return {
    authMode,
    setAuthMode,
    handleSuccess,
  };
};
