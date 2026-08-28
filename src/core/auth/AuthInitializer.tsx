'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/core/store/authStore';

export const AuthInitializer = ({ children }: { children: React.ReactNode }) => {
  const fetchUser = useAuthStore((state) => state.fetchUser);
  const pathname = usePathname();

  useEffect(() => {
    // If on /login or /admin routes, avoid background fetch and mark loading as false
    if (pathname === '/login' || pathname?.startsWith('/admin')) {
      useAuthStore.setState({ loading: false });
      return;
    }
    fetchUser();
  }, [fetchUser, pathname]);

  return <>{children}</>;
};
