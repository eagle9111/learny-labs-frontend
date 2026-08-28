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
  const PUBLIC_ACCESSIBLE_ROUTES = ['/privacy', '/terms'];
  const isPublicAccessibleRoute = PUBLIC_ACCESSIBLE_ROUTES.includes(pathname);

  // Guest-only routes that redirect authenticated users to dashboard
  const GUEST_ONLY_ROUTES = ['/login'];
  const isGuestOnlyRoute = GUEST_ONLY_ROUTES.includes(pathname);

  // Admin routes have their own isolated AdminAuthGuard
  const isAdminRoute = pathname?.startsWith('/admin');

  useEffect(() => {
    if (loading || isAdminRoute) return;

    if (isGuestOnlyRoute && user) {
      router.push('/');
    } else if (!isGuestOnlyRoute && !isPublicAccessibleRoute && !user) {
      router.push('/login');
    }
  }, [user, loading, pathname, isGuestOnlyRoute, isPublicAccessibleRoute, isAdminRoute, router]);

  if (isAdminRoute) {
    return <>{children}</>;
  }

  // On guest-only routes like /login, render immediately without spinner unless redirecting an authenticated user
  if (isGuestOnlyRoute) {
    if (user) {
      return (
        <div className={styles.container}>
          <div className={styles.spinner}></div>
          <div className={styles.text}>Redirecting to dashboard...</div>
        </div>
      );
    }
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
