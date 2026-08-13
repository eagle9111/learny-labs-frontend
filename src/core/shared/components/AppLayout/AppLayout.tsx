'use client';

import React, { useState, ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/core/store/authStore';
import { SideNav } from '../SideNav/SideNav';
import { APP_ROUTES } from '@/core/routes/routes';
import { Navbar } from '@/core/shared/components/Navbar/Navbar';
import styles from './AppLayout.module.css';

export const AppLayout = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  // Hide sidebar on auth/login pages, when unauthenticated, or on full-screen classroom pages
  const isLoginPage = pathname === '/login';
  const isClassroomPage = pathname?.startsWith('/classroom');
  const showSidebar = Boolean(user) && !isLoginPage && !isClassroomPage;

  if (!showSidebar) {
    return <>{children}</>;
  }

  const currentRoute = APP_ROUTES.find(route => {
    if (route.path === '/') return pathname === '/';
    return pathname.startsWith(route.path);
  });
  const showTopBar = currentRoute?.includeTopBar;

  return (
    <div className={styles.layout}>
      <SideNav isOpen={isMobileNavOpen} onClose={() => setIsMobileNavOpen(false)} />
      <main className={styles.mainContent}>
        {showTopBar && (
          <Navbar 
            title={currentRoute?.name} 
            onMenuToggle={() => setIsMobileNavOpen(!isMobileNavOpen)}
            hideMenuOnDesktop={true}
            onBack={currentRoute?.backUrl ? () => router.push(currentRoute.backUrl!) : undefined}
          />
        )}
        {children}
      </main>
    </div>
  );
};
