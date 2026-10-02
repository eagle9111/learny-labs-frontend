'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Menu,
  X,
  ArrowRight,
  Sparkles,
  Brain,
  CreditCard,
  MessageSquare,
} from 'lucide-react';
import learnyLogo from '@/assets/logo/learny_labs_icon.png';
import { useLandingNav } from '../../hooks/useLandingNav';
import styles from './LandingNavbar.module.css';

export const LandingNavbar: React.FC = () => {
  const {
    isVisible,
    isScrolled,
    isMobileMenuOpen,
    toggleMobileMenu,
    closeMobileMenu,
    handleNavClick,
    user,
    getWorkspaceUrl,
    getWorkspaceLoginUrl,
  } = useLandingNav();

  return (
    <header
      className={`${styles.navHeader} ${isVisible ? styles.navHeaderVisible : styles.navHeaderHidden
        } ${isScrolled ? styles.navHeaderScrolled : ''}`}
    >
      <div className={styles.navContainer}>
        {/* Brand Logo with Icon */}
        <Link href="/" className={styles.brandLogoWrap}>
          <div className={styles.brandIconBox}>
            <Image
              src={learnyLogo}
              alt="Learny Labs"
              width={26}
              height={26}
              className={styles.brandIcon}
              priority
            />
          </div>
          <span className={styles.brandName}>Learny Labs</span>
        </Link>

        {/* Center Navigation Links (Desktop) */}
        <nav className={styles.navLinksDesktop}>
          <Link
            href="/#features"
            className={styles.navLink}
            onClick={(e) => handleNavClick(e, '#features')}
          >
            Features
          </Link>
          <Link
            href="/#why-learny-labs"
            className={styles.navLink}
            onClick={(e) => handleNavClick(e, '#why-learny-labs')}
          >
            Why Learny Labs
          </Link>
          <Link
            href="/pricing"
            className={styles.navLink}
            onClick={(e) => handleNavClick(e, '/pricing')}
          >
            Pricing
          </Link>
          <Link
            href="/contact"
            className={styles.navLink}
            onClick={(e) => handleNavClick(e, '/contact')}
          >
            Contact
          </Link>
        </nav>

        {/* Right Action CTAs (Desktop) */}
        <div className={styles.actionsDesktop}>
          {user ? (
            <a href={getWorkspaceUrl()} className={styles.ctaBtn}>
              <span>Go to Workspace</span>
              <ArrowRight size={14} className={styles.ctaIcon} />
            </a>
          ) : (
            <>
              <a href={getWorkspaceLoginUrl()} className={styles.signInBtn} suppressHydrationWarning>
                Log In
              </a>
              <a href={getWorkspaceLoginUrl('register')} className={styles.ctaBtn} suppressHydrationWarning>
                <span>Get Started</span>
                <ArrowRight size={14} className={styles.ctaIcon} />
              </a>
            </>
          )}
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          type="button"
          className={`${styles.mobileMenuToggle} ${isMobileMenuOpen ? styles.mobileMenuToggleActive : ''
            }`}
          onClick={toggleMobileMenu}
          aria-label="Toggle navigation menu"
          aria-expanded={isMobileMenuOpen}
        >
          {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        {/* Mobile Floating Drawer with Backdrop */}
        {isMobileMenuOpen && (
          <>
            <div className={styles.mobileBackdrop} onClick={closeMobileMenu} />
            <div className={styles.mobileDrawer}>
              <nav className={styles.mobileNavList}>
                <Link
                  href="/#features"
                  className={styles.mobileNavLink}
                  onClick={(e) => handleNavClick(e, '#features')}
                >
                  <Sparkles size={18} className={styles.mobileNavIcon} />
                  <span>Features</span>
                </Link>
                <Link
                  href="/#why-learny-labs"
                  className={styles.mobileNavLink}
                  onClick={(e) => handleNavClick(e, '#why-learny-labs')}
                >
                  <Brain size={18} className={styles.mobileNavIcon} />
                  <span>Why Learny Labs</span>
                </Link>
                <Link
                  href="/pricing"
                  className={styles.mobileNavLink}
                  onClick={(e) => handleNavClick(e, '/pricing')}
                >
                  <CreditCard size={18} className={styles.mobileNavIcon} />
                  <span>Pricing</span>
                </Link>
                <Link
                  href="/contact"
                  className={styles.mobileNavLink}
                  onClick={(e) => handleNavClick(e, '/contact')}
                >
                  <MessageSquare size={18} className={styles.mobileNavIcon} />
                  <span>Contact</span>
                </Link>
              </nav>

            <div className={styles.mobileActions}>
              {user ? (
                <a
                  href={getWorkspaceUrl()}
                  className={styles.mobileCtaBtn}
                  onClick={closeMobileMenu}
                >
                  <span>Go to Workspace</span>
                  <ArrowRight size={15} />
                </a>
              ) : (
                <>
                  <a
                    href={getWorkspaceLoginUrl()}
                    className={styles.mobileSignInBtn}
                    onClick={closeMobileMenu}
                    suppressHydrationWarning
                  >
                    Log In
                  </a>
                  <a
                    href={getWorkspaceLoginUrl('register')}
                    className={styles.mobileCtaBtn}
                    onClick={closeMobileMenu}
                    suppressHydrationWarning
                  >
                    <span>Get Started</span>
                    <ArrowRight size={15} />
                  </a>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  </header>
  );
};
