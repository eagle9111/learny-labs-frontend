'use client';

import React, { useEffect, useState, ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAdminAuthStore } from '../../store/adminAuthStore';
import styles from './AdminAuthGuard.module.css';

interface AdminAuthGuardProps {
  children: ReactNode;
}

export const AdminAuthGuard = ({ children }: AdminAuthGuardProps) => {
  const adminUser = useAdminAuthStore((state) => state.adminUser);
  const loading = useAdminAuthStore((state) => state.loading);
  const fetchAdminUser = useAdminAuthStore((state) => state.fetchAdminUser);
  const pathname = usePathname();
  const router = useRouter();
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    fetchAdminUser().finally(() => {
      setInitialized(true);
    });
  }, [fetchAdminUser]);

  const isLoginPage =
    pathname === '/admin/login' ||
    pathname === '/login' ||
    pathname.endsWith('/login');

  const isSubdomain =
    typeof window !== 'undefined' &&
    (window.location.hostname.startsWith('admin.') ||
      window.location.hostname.startsWith('admin:'));

  useEffect(() => {
    if (!initialized || loading) return;

    if (isLoginPage && adminUser) {
      const target = isSubdomain ? '/overview' : '/admin/overview';
      router.replace(target);
    } else if (!isLoginPage && !adminUser) {
      const target = isSubdomain ? '/login' : '/admin/login';
      router.replace(target);
    }
  }, [adminUser, initialized, loading, isLoginPage, isSubdomain, router]);

  // If on login page, render form directly if not logged in
  if (isLoginPage) {
    if (adminUser) {
      return (
        <div className={styles.container}>
          <div className={styles.spinnerContainer}>
            <div className={styles.spinner} />
            <div className={styles.innerGlow} />
          </div>
          <div className={styles.title}>Learny Labs Admin</div>
          <div className={styles.subtitle}>Redirecting to dashboard...</div>
        </div>
      );
    }
    return <>{children}</>;
  }

  // On protected admin pages, wait until session is verified
  if (!initialized || loading || !adminUser) {
    return (
      <div className={styles.container}>
        <div className={styles.spinnerContainer}>
          <div className={styles.spinner} />
          <div className={styles.innerGlow} />
        </div>
        <div className={styles.title}>Learny Labs Admin</div>
        <div className={styles.subtitle}>Securing administrator session...</div>
      </div>
    );
  }

  return <>{children}</>;
};
