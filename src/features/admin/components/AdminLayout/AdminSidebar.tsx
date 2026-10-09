import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Building2, Layers, LogOut, X, Bell, Tag, Star, Coins, ReceiptText, Mail, TicketPercent } from 'lucide-react';
import { useAdminAuthStore } from '../../store/adminAuthStore';
import styles from './AdminLayout.module.css';

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({ isOpen, onClose }) => {
  const pathname = usePathname();
  const logoutAdmin = useAdminAuthStore((state) => state.logoutAdmin);

  const isOverview = pathname === '/admin/overview' || pathname === '/admin';
  const isTransactions = pathname.startsWith('/admin/transactions');
  const isOrganizations = pathname.startsWith('/admin/organizations');
  const isNotifications = pathname.startsWith('/admin/notifications');
  const isEmails = pathname.startsWith('/admin/emails');
  const isSessions = pathname.startsWith('/admin/sessions');
  const isSessionCosts = pathname.startsWith('/admin/session-costs');
  const isPrices = pathname.startsWith('/admin/prices');
  const isUserRates = pathname.startsWith('/admin/user-rates');
  const isPromoCodes = pathname.startsWith('/admin/promocodes');

  return (
    <>
      {isOpen && <div className={styles.backdrop} onClick={onClose} aria-hidden="true" />}
      <aside className={`${styles.sidebar} ${isOpen ? styles.sidebarOpen : ''}`}>
        <div className={styles.brand}>
          <div className={styles.brandInfo}>
            <span className={styles.brandName}>Learny Labs</span>
            <span className={styles.brandBadge}>Admin</span>
          </div>
          <button
            type="button"
            className={styles.mobileCloseBtn}
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className={styles.nav}>
          <Link
            href="/admin/overview"
            className={`${styles.navItem} ${isOverview ? styles.navItemActive : ''}`}
            onClick={onClose}
          >
            <LayoutDashboard size={16} />
            <span>Overview & Users</span>
          </Link>

          <Link
            href="/admin/transactions"
            className={`${styles.navItem} ${isTransactions ? styles.navItemActive : ''}`}
            onClick={onClose}
          >
            <ReceiptText size={16} />
            <span>Billing & Transactions</span>
          </Link>

          <Link
            href="/admin/organizations"
            className={`${styles.navItem} ${isOrganizations ? styles.navItemActive : ''}`}
            onClick={onClose}
          >
            <Building2 size={16} />
            <span>Organizations</span>
          </Link>

          <Link
            href="/admin/notifications"
            className={`${styles.navItem} ${isNotifications ? styles.navItemActive : ''}`}
            onClick={onClose}
          >
            <Bell size={16} />
            <span>Notifications & Requests</span>
          </Link>

          <Link
            href="/admin/emails"
            className={`${styles.navItem} ${isEmails ? styles.navItemActive : ''}`}
            onClick={onClose}
          >
            <Mail size={16} />
            <span>Email Dispatcher</span>
          </Link>

          <Link
            href="/admin/sessions"
            className={`${styles.navItem} ${isSessions ? styles.navItemActive : ''}`}
            onClick={onClose}
          >
            <Layers size={16} />
            <span>Session Management</span>
          </Link>

          <Link
            href="/admin/session-costs"
            className={`${styles.navItem} ${isSessionCosts ? styles.navItemActive : ''}`}
            onClick={onClose}
          >
            <Coins size={16} />
            <span>Unit Economics</span>
          </Link>

          <Link
            href="/admin/prices"
            className={`${styles.navItem} ${isPrices ? styles.navItemActive : ''}`}
            onClick={onClose}
          >
            <Tag size={16} />
            <span>Pricing & Sales</span>
          </Link>

          <Link
            href="/admin/user-rates"
            className={`${styles.navItem} ${isUserRates ? styles.navItemActive : ''}`}
            onClick={onClose}
          >
            <Star size={16} />
            <span>User Rates</span>
          </Link>

          <Link
            href="/admin/promocodes"
            className={`${styles.navItem} ${isPromoCodes ? styles.navItemActive : ''}`}
            onClick={onClose}
          >
            <TicketPercent size={16} />
            <span>Promo Codes</span>
          </Link>
        </nav>

        <div className={styles.sidebarFooter}>
          <button
            type="button"
            onClick={logoutAdmin}
            className={styles.logoutBtn}
            title="Sign out of Admin Portal"
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};
