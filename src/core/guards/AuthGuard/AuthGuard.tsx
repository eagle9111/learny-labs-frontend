'use client';

import { useAuthStore } from '@/core/store/authStore';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, ReactNode } from 'react';
import styles from './AuthGuard.module.css';

export const AuthGuard = ({ children }: { children: ReactNode }) => {
  const user = useAuthStore((state) => state.user);
  const loading = useAuthStore((state) => state.loading);
  const router = useRouter();
  const pathname = usePathname();

  // Public accessible routes for both guests and authenticated users
  const PUBLIC_ACCESSIBLE_ROUTES = ['/', '/privacy', '/terms'];
  const isPublicAccessibleRoute = PUBLIC_ACCESSIBLE_ROUTES.includes(pathname);

  // Guest-only routes — always render immediately (login form handles post-auth redirect)
  const GUEST_ONLY_ROUTES = ['/login'];
  const isGuestOnlyRoute = GUEST_ONLY_ROUTES.includes(pathname);

  // Admin routes have their own isolated AdminAuthGuard
  const isAdminRoute = pathname?.startsWith('/admin');

  useEffect(() => {
    if (loading || isAdminRoute || isGuestOnlyRoute) return;

    // Redirect unauthenticated users from protected routes to /login on apex domain
    if (!isPublicAccessibleRoute && !user) {
      if (typeof window !== 'undefined') {
        const hostname = window.location.hostname;
        const port = window.location.port ? `:${window.location.port}` : '';
        if (hostname.startsWith('workspace.')) {
          const mainHost = hostname.replace(/^workspace\./, '');
          const target = `${window.location.protocol}//${mainHost}${port}/login`;
          window.location.href = target;
          return;
        }
      }
      router.push('/login');
    }
  }, [user, loading, pathname, isGuestOnlyRoute, isPublicAccessibleRoute, isAdminRoute, router]);

  if (isAdminRoute) {
    return <>{children}</>;
  }

  // On guest-only routes like /login, always render immediately
  if (isGuestOnlyRoute) {
    return <>{children}</>;
  }

  // On protected routes, show loading spinner while verifying authentication
  if (loading || (!isPublicAccessibleRoute && !user)) {
    return (
      <div className={styles.container}>
        <div className={styles.spinner}></div>
        <div className={styles.text}>Loading Learny Labs...</div>
      </div>
    );
  }

  return <>{children}</>;
};

