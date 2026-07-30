'use client';
import { useAuth } from '@/core/auth/AuthProvider';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, ReactNode } from 'react';
import { APP_ROUTES } from '@/core/routes/routes';
import styles from './AuthGuard.module.css';

export const AuthGuard = ({ children }: { children: ReactNode }) => {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const PUBLIC_ROUTES = ['/login'];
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
