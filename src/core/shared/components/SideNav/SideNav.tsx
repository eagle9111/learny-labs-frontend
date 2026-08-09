'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { X, ChevronDown } from 'lucide-react';
import learnyLabsLogo from '@/assets/logo/learny_labs_icon.png';
import { useSideNav } from './hooks/useSideNav';
import styles from './SideNav.module.css';

export interface SideNavItem {
  id: string;
  path: string;
  label: string;
  icon: React.ReactNode;
  children?: SideNavItem[];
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
  exactMatch = true,
  isOpen = false,
  onClose,
}) => {
  const {
    itemsToRender,
    expandedGroups,
    toggleGroup,
    isItemActive,
    isGroupActive,
    handleLinkClick,
  } = useSideNav({ topItems, exactMatch, onClose });

  const renderItem = (item: SideNavItem) => {
    if (item.children && item.children.length > 0) {
      const groupActive = isGroupActive(item);
      const itemActive = isItemActive(item.path);
      const isExpanded = expandedGroups[item.id] ?? groupActive;

      return (
        <div key={item.id} className={styles.sideNavGroup}>
          <div className={styles.sideNavGroupHeader}>
            <Link
              href={item.path}
              className={`${styles.sideNavItem} ${styles.sideNavGroupLink} ${
                itemActive ? styles.sideNavItemActive : ''
              }`}
              onClick={handleLinkClick}
            >
              {item.icon}
              <span className={styles.sideNavText}>{item.label}</span>
            </Link>
            <button
              className={styles.sideNavChevronBtn}
              onClick={() => toggleGroup(item.id)}
              type="button"
              aria-label={`Toggle ${item.label} dropdown`}
            >
              <ChevronDown
                size={16}
                className={`${styles.sideNavChevron} ${
                  isExpanded ? styles.sideNavChevronOpen : ''
                }`}
              />
            </button>
          </div>
          <div
            className={`${styles.sideNavChildren} ${
              isExpanded ? styles.sideNavChildrenOpen : ''
            }`}
          >
            <div className={styles.sideNavChildrenInner}>
              {item.children.map((child: SideNavItem) => {
                const isActive = isItemActive(child.path);
                return (
                  <Link
                    key={child.id}
                    href={child.path}
                    className={`${styles.sideNavItem} ${styles.sideNavChildItem} ${
                      isActive ? styles.sideNavItemActive : ''
                    }`}
                    onClick={handleLinkClick}
                  >
                    {child.icon}
                    <span className={styles.sideNavText}>{child.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    const isActive = isItemActive(item.path);
    return (
      <Link
        key={item.id}
        href={item.path}
        className={`${styles.sideNavItem} ${isActive ? styles.sideNavItemActive : ''}`}
        onClick={handleLinkClick}
      >
        {item.icon}
        <span className={styles.sideNavText}>{item.label}</span>
      </Link>
    );
  };

  return (
    <>
      {/* Mobile & Desktop Backdrop Overlay */}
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
              <X size={18} />
            </button>
          )}
        </div>

        <div className={styles.sideNavTop}>
          {itemsToRender.map((item: SideNavItem) => renderItem(item))}
        </div>

        {bottomItems && bottomItems.length > 0 && (
          <div className={styles.sideNavBottom}>
            {bottomItems.map((item: SideNavItem) => renderItem(item))}
          </div>
        )}
      </aside>
    </>
  );
};
