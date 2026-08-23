import { useState } from 'react';

type Tab = 'personal' | 'organization';
type OrgMode = 'login' | 'register' | 'forgot_password';

export const useLoginScreen = () => {
  const [activeTab, setActiveTab] = useState<Tab>('personal');
  const [orgMode, setOrgMode] = useState<OrgMode>('login');

  const handleSuccess = () => {
    window.location.href = '/';
  };

  return {
    activeTab,
    setActiveTab,
    orgMode,
    setOrgMode,
    handleSuccess
  };
};
