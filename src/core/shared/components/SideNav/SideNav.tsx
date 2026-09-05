'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { X, Plus, Lock } from 'lucide-react';
import learnyLabsLogo from '@/assets/logo/learny_labs_icon.png';
import { useSideNav } from './hooks/useSideNav';
import styles from './SideNav.module.css';

export interface SideNavItem {
  id: string;
  path: string;
  label: string;
  icon: React.ReactNode;
  sectionTitle?: string;
  children?: SideNavItem[];
  isLocked?: boolean;
  badgeCount?: number;
}

export interface SideNavProps {
  topItems?: SideNavItem[];
  bottomItems?: SideNavItem[];
  exactMatch?: boolean;
  isOpen?: boolean;
  onClose?: () => void;
}

export const SideNav: React.FC<SideNavProps> = ({
  topItems,
  bottomItems,
  isOpen = false,
  onClose,
}) => {
  const {
    itemsToRender,
    isItemActive,
    handleLinkClick,
    openCreateProjectModal,
    user,
  } = useSideNav({ topItems, onClose });

  const renderItem = (item: SideNavItem) => {
    // If it's a create-project prompt item
    if (item.id === 'create-project-prompt' || item.path === '#') {
      return (
        <React.Fragment key={item.id}>
          {item.sectionTitle && (
            <div className={styles.sectionHeader}>{item.sectionTitle}</div>
          )}
          <button
            type="button"
            className={styles.sideNavItem}
            onClick={() => {
              handleLinkClick();
              openCreateProjectModal();
            }}
          >
            {item.icon}
            <span className={styles.sideNavText}>{item.label}</span>
          </button>
        </React.Fragment>
      );
    }

    // If item is locked because no project exists yet
    if (item.isLocked) {
      return (
        <React.Fragment key={item.id}>
          {item.sectionTitle && (
            <div className={styles.sectionHeader}>{item.sectionTitle}</div>
          )}
          <button
            type="button"
            className={`${styles.sideNavItem} ${styles.sideNavItemLocked}`}
            onClick={() => {
              handleLinkClick();
              openCreateProjectModal();
            }}
            title={`Create a project to access ${item.label}`}
          >
            <span className={styles.lockedIconWrap}>{item.icon}</span>
            <span className={styles.sideNavText}>{item.label}</span>
            <Lock size={12} className={styles.lockBadgeIcon} />
          </button>
        </React.Fragment>
      );
    }

    const isActive = isItemActive(item.path);

    return (
      <React.Fragment key={item.id}>
        {item.sectionTitle && (
          <div className={styles.sectionHeader}>{item.sectionTitle}</div>
        )}
        <Link
          href={item.path}
          className={`${styles.sideNavItem} ${isActive ? styles.sideNavItemActive : ''}`}
          onClick={handleLinkClick}
        >
          {item.icon}
          <span className={styles.sideNavText}>{item.label}</span>
          {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
            <span className={styles.unreadBadge}>
              {item.badgeCount > 99 ? '99+' : item.badgeCount}
            </span>
          )}
        </Link>
      </React.Fragment>
    );
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && onClose && (
        <div className={styles.sideNavOverlay} onClick={onClose} />
      )}

      <aside className={`${styles.sideNav} ${isOpen ? styles.sideNavOpen : ''}`}>
        {/* Brand Header */}
        <div className={styles.brandHeader}>
          <Link href="/" className={styles.logoLink} onClick={handleLinkClick}>
            <Image src={learnyLabsLogo} alt="Learny Labs" width={28} height={28} priority />
            <span className={styles.brandTitle}>Learny Labs</span>
          </Link>
          {onClose && (
            <button className={styles.mobileCloseBtn} onClick={onClose} aria-label="Close sidebar">
              <X size={20} />
            </button>
          )}
        </div>

        {/* Project Navigation Links */}
        <div className={styles.sideNavTop}>
          {itemsToRender.map((item: SideNavItem) => renderItem(item))}
        </div>

        {/* Bottom Actions */}
        <div className={styles.sideNavBottom}>
          {bottomItems && bottomItems.length > 0 && (
            <div className={styles.sideNavBottomItems}>
              {bottomItems.map((item: SideNavItem) => renderItem(item))}
            </div>
          )}

          {/* Quick Create Project Button */}
          <button
            type="button"
            className={styles.newProjectSideNavBtn}
            onClick={() => {
              handleLinkClick();
              openCreateProjectModal();
            }}
          >
            <Plus size={16} />
            <span>Create New Project</span>
          </button>
        </div>
      </aside>
    </>
  );
};
