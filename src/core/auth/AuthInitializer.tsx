'use client';
import { useEffect } from 'react';
import { useAuthStore } from '@/core/store/authStore';

export const AuthInitializer = ({ children }: { children: React.ReactNode }) => {
  const fetchUser = useAuthStore((state) => state.fetchUser);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  return <>{children}</>;
};
