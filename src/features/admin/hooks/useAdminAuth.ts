import { useEffect } from 'react';
import { useAdminAuthStore } from '../store/adminAuthStore';

export const useAdminAuth = () => {
  const adminUser = useAdminAuthStore((state) => state.adminUser);
  const loading = useAdminAuthStore((state) => state.loading);
  const fetchAdminUser = useAdminAuthStore((state) => state.fetchAdminUser);
  const logoutAdmin = useAdminAuthStore((state) => state.logoutAdmin);

  useEffect(() => {
    fetchAdminUser();
  }, [fetchAdminUser]);

  return {
    adminUser,
    loading,
    logoutAdmin,
    isAuthenticated: Boolean(adminUser),
  };
};
