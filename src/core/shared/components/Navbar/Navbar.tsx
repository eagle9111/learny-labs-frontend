'use client';

import React from 'react';
import { useAuthStore } from '@/core/store/authStore';
import { useProjectStore } from '@/core/store/projectStore';
import { useNotificationStore } from '@/core/store/notificationStore';
import { ArrowLeft, Menu } from 'lucide-react';
import { UserProfileMenu } from '@/features/user_profile/components/UserProfileMenu/UserProfileMenu';
import { CreditPill } from '@/features/payment/components/CreditPill/CreditPill';
import { ProjectSelector } from '@/core/shared/components/ProjectSelector/ProjectSelector';
import styles from './Navbar.module.css';

interface NavbarProps {
  title?: string | React.ReactNode;
  onBack?: () => void;
  actions?: React.ReactNode;
  onMenuToggle?: () => void;
  hideMenuOnDesktop?: boolean;
  showProjectSelector?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  title,
  onBack,
  actions,
  onMenuToggle,
  hideMenuOnDesktop = false,
  showProjectSelector = true,
}) => {
  const user = useAuthStore((state) => state.user);
  const toggleMobileNav = useProjectStore((state) => state.toggleMobileNav);
  const unreadCount = useNotificationStore((state) => state.unreadCount);

  if (!user) return null;

  const handleMenuClick = () => {
    if (onMenuToggle) {
      onMenuToggle();
    } else {
      toggleMobileNav();
    }
  };

  return (
    <header className={styles.header}>
      <div className={styles.leftSection}>
        {/* Desktop Back button on max left */}
        {onBack && (
          <button
            className={`${styles.backBtn} ${styles.desktopBackBtn}`}
            onClick={onBack}
            aria-label="Go back"
          >
            <ArrowLeft size={20} />
          </button>
        )}

        {/* Mobile hamburger menu toggle */}
        <button
          className={`${styles.menuToggleBtn} ${
            hideMenuOnDesktop ? styles.hideOnDesktop : ''
          }`}
          onClick={handleMenuClick}
          aria-label="Open project navigation"
        >
          <span className={styles.hamIconWrap}>
            <Menu size={22} />
            {unreadCount > 0 && (
              <span
                className={styles.hamBadge}
                aria-label={`${unreadCount} unread notifications`}
              />
            )}
          </span>
        </button>

        {/* Google Console-Style Project Selector */}
        {showProjectSelector && <ProjectSelector />}

        {/* Optional Title Container */}
        {title && (
          <div
            className={`${styles.titleContainer} ${
              !showProjectSelector ? styles.titleVisibleOnMobile : ''
            }`}
          >
            {typeof title === 'string' ? (
              <h1 className={styles.title}>{title}</h1>
            ) : (
              title
            )}
          </div>
        )}
      </div>

      <div className={styles.rightSection}>
        {/* Actions (Files, New Session, etc.) */}
        {actions && <div className={styles.navbarActions}>{actions}</div>}

        {/* Study Credits Pill with + */}
        <CreditPill />

        {/* Profile Section */}
        <UserProfileMenu />
      </div>
    </header>
  );
};
