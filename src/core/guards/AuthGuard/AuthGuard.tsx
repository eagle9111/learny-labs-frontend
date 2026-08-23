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

  const PUBLIC_ROUTES = ['/login', '/privacy', '/terms'];
  const isPublicRoute = PUBLIC_ROUTES.includes(pathname);

  useEffect(() => {
    if (loading) return;

    if (!isPublicRoute && !user) {
      router.push('/login');
    } else if (isPublicRoute && user) {
      router.push('/');
    }
  }, [user, loading, pathname, isPublicRoute, router]);

  if (loading || (!isPublicRoute && !user)) {
    return (
      <div className={styles.container}>
        <div className={styles.spinner}></div>
        <div className={styles.text}>Loading Learny Labs...</div>
      </div>
    );
  }

  return <>{children}</>;
};
