'use client';

import React, { useState } from 'react';
import { useAuthStore } from '@/core/store/authStore';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut, Home, ArrowLeft, Menu, X, Plus } from 'lucide-react';
import Image from 'next/image';
import learnyLabsLogo from '@/assets/logo/learny_labs_icon.png';
import { DropdownMenu, DropdownItem } from '../DropdownMenu/DropdownMenu';
import styles from './Navbar.module.css';

interface NavbarProps {
  title?: string | React.ReactNode;
  onBack?: () => void;
  actions?: React.ReactNode;
  mobileActions?: DropdownItem[];
  onMenuToggle?: () => void;
  hideMenuOnDesktop?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  title, 
  onBack, 
  actions, 
  mobileActions, 
  onMenuToggle,
  hideMenuOnDesktop = false
}) => {
  const user = useAuthStore((state) => state.user);
  const logoutUser = useAuthStore((state) => state.logoutUser);
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  if (!user) return null;

  return (
    <>
      <header className={styles.header}>
        <div className={styles.leftSection}>
          {/* Desktop Back button on max left */}
          {onBack && (
            <button className={`${styles.backBtn} ${styles.desktopBackBtn}`} onClick={onBack} aria-label="Go back">
              <ArrowLeft size={20} />
            </button>
          )}

          {/* Mobile hamburger menu toggle */}
          <button 
            className={`${styles.menuToggleBtn} ${hideMenuOnDesktop ? styles.hideOnDesktop : ''}`} 
            onClick={onMenuToggle || (() => setIsMenuOpen(!isMenuOpen))}
            aria-label="Toggle menu"
          >
            {isMenuOpen || (onMenuToggle && isMenuOpen) ? <X size={22} /> : <Menu size={22} />}
          </button>

          <Link href="/" className={styles.logoContainer}>
            <Image src={learnyLabsLogo} alt="Learny Labs Logo" width={32} height={32} priority />
            <span className={styles.logoText}>Learny Labs</span>
          </Link>

          {/* Desktop Title */}
          <div className={styles.desktopTitleGroup}>
            {title && (
              <>
                <div className={styles.divider} />
                <div className={styles.titleContainer}>
                  {typeof title === 'string' ? (
                    <h1 className={styles.title}>{title}</h1>
                  ) : (
                    title
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        <div className={styles.rightSection}>

          {/* Desktop Actions */}
          {actions && (
            <div className={styles.desktopActions}>
              {actions}
            </div>
          )}

          {/* Profile Section */}
          <div className={styles.profileSection}>
            <DropdownMenu 
              trigger={
                <div className={styles.profileContainer}>
                  <div className={styles.profileMeta}>
                    {user.pic ? (
                      <img src={user.pic} alt="Profile" className={styles.profilePic} />
                    ) : (
                      <div className={styles.profilePicFallback}>
                        {user.full_name?.charAt(0).toUpperCase() || 'U'}
                      </div>
                    )}
                  </div>
                </div>
              }
              items={[
                { 
                  label: 'Log out', 
                  icon: <LogOut size={16} />,
                  danger: true, 
                  onClick: logoutUser 
                }
              ]}
            />
          </div>
        </div>
      </header>

      {/* Sub Header for Mobile — only on inner pages that have a back button */}
      {onBack && (
        <div className={styles.subHeader}>
          <div className={styles.subHeaderLeft}>
            <button className={styles.subBackBtn} onClick={onBack} aria-label="Go back">
              <ArrowLeft size={20} />
            </button>
            {title && (
              <div className={styles.subTitleContainer}>
                {typeof title === 'string' ? (
                  <h2 className={styles.subTitle}>{title}</h2>
                ) : (
                  title
                )}
              </div>
            )}
          </div>
          {actions && (
            <div className={styles.subHeaderActions}>
              {actions}
            </div>
          )}
        </div>
      )}

      {/* Mobile Drawer Navigation Overlay */}
      {isMenuOpen && (
        <div className={styles.drawerOverlay} onClick={() => setIsMenuOpen(false)}>
          <div className={styles.drawerContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.drawerHeader}>
              <span className={styles.drawerLogoText}>Menu</span>
              <button className={styles.drawerCloseBtn} onClick={() => setIsMenuOpen(false)} aria-label="Close menu">
                <X size={24} />
              </button>
            </div>
            <nav className={styles.drawerNav}>
              <Link 
                href="/" 
                className={`${styles.drawerNavLink} ${pathname === '/' ? styles.drawerNavLinkActive : ''}`}
                onClick={() => setIsMenuOpen(false)}
              >
                <Home size={18} />
                <span>Home</span>
              </Link>
            </nav>
          </div>
        </div>
      )}
    </>
  );
};
