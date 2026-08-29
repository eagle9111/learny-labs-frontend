import { useState } from 'react';

export type AuthMode = 'login' | 'org_register' | 'forgot';

export const useLoginScreen = () => {
  const [authMode, setAuthMode] = useState<AuthMode>('login');

  const handleSuccess = (loginData?: import('../interfaces/auth.interface').LoginResponse) => {
    if (typeof window === 'undefined') return;
    const hostname = window.location.hostname;
    const port = window.location.port ? `:${window.location.port}` : '';
    const syncParam = loginData?.refresh_token ? `?auth_sync=${encodeURIComponent(loginData.refresh_token)}` : '';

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

  return {
    authMode,
    setAuthMode,
    handleSuccess,
  };
};
