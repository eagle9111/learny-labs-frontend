'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Menu } from 'lucide-react';
import { AdminUser } from '../../interfaces/admin.interface';
import styles from './AdminLayout.module.css';

interface AdminHeaderProps {
  adminUser: AdminUser | null;
  onOpenMobileSidebar: () => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  adminUser,
  onOpenMobileSidebar,
}) => {
  const pathname = usePathname();

  const getPageTitle = (path: string): string => {
    if (path.startsWith('/admin/promocodes')) return 'Promo Codes';
    if (path.startsWith('/admin/transactions')) return 'Billing & Transactions';
    if (path.startsWith('/admin/organizations')) return 'Organizations';
    if (path.startsWith('/admin/notifications')) return 'Notifications & Requests';
    if (path.startsWith('/admin/emails')) return 'Email Dispatcher';
    if (path.startsWith('/admin/sessions')) return 'Session Management';
    if (path.startsWith('/admin/session-costs')) return 'Unit Economics';
    if (path.startsWith('/admin/prices')) return 'Pricing & Sales';
    if (path.startsWith('/admin/user-rates')) return 'User Rates';
    return 'Overview';
  };

  return (
    <header className={styles.header}>
      <div className={styles.headerLeft}>
        <button
          type="button"
          className={styles.mobileMenuBtn}
          onClick={onOpenMobileSidebar}
          aria-label="Open sidebar menu"
        >
          <Menu size={20} />
        </button>
        <span className={styles.headerTitle}>{getPageTitle(pathname)}</span>
      </div>

      <div className={styles.headerRight}>
        <span className={styles.userEmail} title={adminUser?.email || ''}>
          {adminUser?.email || ''}
        </span>
      </div>
    </header>
  );
};
