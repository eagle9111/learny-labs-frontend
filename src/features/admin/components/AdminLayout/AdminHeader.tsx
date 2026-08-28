'use client';

import React from 'react';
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
        <span className={styles.headerTitle}>Overview</span>
      </div>

      <div className={styles.headerRight}>
        <span className={styles.userEmail} title={adminUser?.email || ''}>
          {adminUser?.email || ''}
        </span>
      </div>
    </header>
  );
};
