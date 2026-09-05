'use client';

import React from 'react';
import Link from 'next/link';
import { Menu, X, ArrowRight } from 'lucide-react';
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
        {/* Brand Logo: Clean Minimal Editorial Typography (No Icons/Badges) */}
        <Link href="/" className={styles.brandLogoWrap}>
          <span className={styles.brandName}>Learny Labs</span>
        </Link>

        {/* Center Navigation Links (Desktop) */}
        <nav className={styles.navLinksDesktop}>
          <Link
            href="#features"
            className={styles.navLink}
            onClick={(e) => handleNavClick(e, '#features')}
          >
            Features
          </Link>
          <Link
            href="#why-learny-labs"
            className={styles.navLink}
            onClick={(e) => handleNavClick(e, '#why-learny-labs')}
          >
            Why Learny Labs
          </Link>
          {/* <Link
            href="#institutions"
            className={styles.navLink}
            onClick={(e) => handleNavClick(e, '#institutions')}
          >
            Institutions
          </Link> */}
          <Link
            href="#pricing"
            className={styles.navLink}
            onClick={(e) => handleNavClick(e, '#pricing')}
          >
            Pricing
          </Link>
          <Link
            href="#contact"
            className={styles.navLink}
            onClick={(e) => handleNavClick(e, '#contact')}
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
          {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        {/* Mobile Floating Drawer */}
        {isMobileMenuOpen && (
          <div className={styles.mobileDrawer}>
            <nav className={styles.mobileNavList}>
              <Link
                href="#features"
                className={styles.mobileNavLink}
                onClick={(e) => handleNavClick(e, '#features')}
              >
                Features
              </Link>
              <Link
                href="#why-learny-labs"
                className={styles.mobileNavLink}
                onClick={(e) => handleNavClick(e, '#why-learny-labs')}
              >
                Why Learny Labs
              </Link>
              {/* <Link
                href="#institutions"
                className={styles.mobileNavLink}
                onClick={(e) => handleNavClick(e, '#institutions')}
              >
                Institutions
              </Link> */}
              <Link
                href="#pricing"
                className={styles.mobileNavLink}
                onClick={(e) => handleNavClick(e, '#pricing')}
              >
                Pricing
              </Link>
              <Link
                href="#contact"
                className={styles.mobileNavLink}
                onClick={(e) => handleNavClick(e, '#contact')}
              >
                Contact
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
        )}
      </div>
    </header>
  );
};
