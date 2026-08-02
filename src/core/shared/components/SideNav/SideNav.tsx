'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X, ChevronDown } from 'lucide-react';
import styles from './SideNav.module.css';

export interface SideNavItem {
  id: string;
  path: string;
  label: string;
  icon: React.ReactNode;
  children?: SideNavItem[];
}

export interface SideNavProps {
  topItems: SideNavItem[];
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
  onClose
}) => {
  const pathname = usePathname();
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});

  const isItemActive = (path: string) => {
    if (exactMatch) {
      return pathname === path;
    }
    return pathname === path || pathname.startsWith(path + '/');
  };

  const isGroupActive = (item: SideNavItem): boolean => {
    if (item.children) {
      return item.children.some((child) => isItemActive(child.path));
    }
    return isItemActive(item.path);
  };

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleLinkClick = () => {
    if (onClose) {
      onClose();
    }
  };

  const renderItem = (item: SideNavItem) => {
    if (item.children && item.children.length > 0) {
      const groupActive = isGroupActive(item);
      const isExpanded = expandedGroups[item.id] ?? groupActive;

      return (
        <div key={item.id} className={styles.sideNavGroup}>
          <button
            className={`${styles.sideNavItem} ${styles.sideNavGroupToggle} ${groupActive ? styles.sideNavItemActive : ''}`}
            onClick={() => toggleGroup(item.id)}
            type="button"
          >
            {item.icon}
            <span className={styles.sideNavText}>{item.label}</span>
            <ChevronDown
              size={16}
              className={`${styles.sideNavChevron} ${isExpanded ? styles.sideNavChevronOpen : ''}`}
            />
          </button>
          <div className={`${styles.sideNavChildren} ${isExpanded ? styles.sideNavChildrenOpen : ''}`}>
            <div className={styles.sideNavChildrenInner}>
              {item.children.map((child) => {
                const isActive = isItemActive(child.path);
                return (
                  <Link
                    key={child.id}
                    href={child.path}
                    className={`${styles.sideNavItem} ${styles.sideNavChildItem} ${isActive ? styles.sideNavItemActive : ''}`}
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
      {/* Mobile Drawer Overlay Backdrop */}
      {isOpen && onClose && (
        <div className={styles.sideNavOverlay} onClick={onClose} />
      )}

      <aside className={`${styles.sideNav} ${isOpen ? styles.sideNavOpen : styles.sideNavClosed}`}>
        {/* Mobile-only Header with Close button */}
        {onClose && (
          <div className={styles.mobileSideNavHeader}>
            <span className={styles.mobileSideNavTitle}>Navigation</span>
            <button className={styles.mobileCloseBtn} onClick={onClose} aria-label="Close sidebar">
              <X size={20} />
            </button>
          </div>
        )}

        <div className={styles.sideNavTop}>
          {topItems.map((item) => renderItem(item))}
        </div>
        
        {bottomItems && bottomItems.length > 0 && (
          <div className={styles.sideNavBottom}>
            {bottomItems.map((item) => renderItem(item))}
          </div>
        )}
      </aside>
    </>
  );
};
