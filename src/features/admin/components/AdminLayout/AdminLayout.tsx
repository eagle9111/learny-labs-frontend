'use client';

import React, { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { useAdminAuthStore } from '../../store/adminAuthStore';
import { useAdminLayout } from '../../hooks/useAdminLayout';
import { AdminSidebar } from './AdminSidebar';
import { AdminHeader } from './AdminHeader';
import styles from './AdminLayout.module.css';

interface AdminLayoutProps {
  children: ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const pathname = usePathname();
  const adminUser = useAdminAuthStore((state) => state.adminUser);
  const { isMobileSidebarOpen, openMobileSidebar, closeMobileSidebar } =
    useAdminLayout();

  const isLoginPage = pathname === '/admin/login' || pathname === '/login';

  if (isLoginPage) {
    return <>{children}</>;
  }

  return (
    <div className={styles.layoutContainer}>
      <AdminSidebar
        isOpen={isMobileSidebarOpen}
        onClose={closeMobileSidebar}
      />
      <div className={styles.mainWrapper}>
        <AdminHeader
          adminUser={adminUser}
          onOpenMobileSidebar={openMobileSidebar}
        />
        <main className={styles.contentArea}>{children}</main>
      </div>
    </div>
  );
};
