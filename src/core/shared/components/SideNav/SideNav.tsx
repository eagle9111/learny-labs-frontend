'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import styles from './SideNav.module.css';

export interface SideNavItem {
  id: string;
  path: string;
  label: string;
  icon: React.ReactNode;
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

  const isItemActive = (path: string) => {
    if (exactMatch) {
      return pathname === path;
    }
    return pathname === path || pathname.startsWith(path + '/');
  };

  const handleLinkClick = () => {
    if (onClose) {
      onClose();
    }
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
          {topItems.map((item) => {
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
          })}
        </div>
        
        {bottomItems && bottomItems.length > 0 && (
          <div className={styles.sideNavBottom}>
            {bottomItems.map((item) => {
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
            })}
          </div>
        )}
      </aside>
    </>
  );
};
