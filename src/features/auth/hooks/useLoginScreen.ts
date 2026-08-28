import { useState } from 'react';

export type AuthMode = 'login' | 'org_register' | 'forgot';

export const useLoginScreen = () => {
  const [authMode, setAuthMode] = useState<AuthMode>('login');

  const handleSuccess = () => {
    window.location.href = '/';
  };

  return {
    authMode,
    setAuthMode,
    handleSuccess,
  };
};
