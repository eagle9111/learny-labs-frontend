'use client';

import React from 'react';
import Link from 'next/link';
import { Menu, X, ArrowRight, Sparkles } from 'lucide-react';
import { useLandingNav } from '../../hooks/useLandingNav';
import styles from './LandingNavbar.module.css';

export const LandingNavbar: React.FC = () => {
  const {
    isVisible,
    isScrolled,
    isMobileMenuOpen,
    user,
    getWorkspaceUrl,
    toggleMobileMenu,
    closeMobileMenu,
    handleNavClick,
  } = useLandingNav();

  return (
    <header
      className={`${styles.navHeader} ${
        isVisible ? styles.navHeaderVisible : styles.navHeaderHidden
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
          <Link
            href="#institutions"
            className={styles.navLink}
            onClick={(e) => handleNavClick(e, '#institutions')}
          >
            Institutions
          </Link>
          <Link
            href="#pricing"
            className={styles.navLink}
            onClick={(e) => handleNavClick(e, '#pricing')}
          >
            Pricing
          </Link>
        </nav>

        {/* Right Action CTAs (Desktop) */}
        <div className={styles.actionsDesktop}>
          {user ? (
            <a href={getWorkspaceUrl()} className={styles.ctaBtn}>
              <Sparkles size={14} className={styles.ctaSparkle} />
              <span>Workspace</span>
              <ArrowRight size={14} className={styles.ctaIcon} />
            </a>
          ) : (
            <>
              <Link href="/login" className={styles.signInBtn}>
                Log In
              </Link>
              <Link href="/login" className={styles.ctaBtn}>
                <span>Get Started</span>
                <ArrowRight size={14} className={styles.ctaIcon} />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          type="button"
          className={`${styles.mobileMenuToggle} ${
            isMobileMenuOpen ? styles.mobileMenuToggleActive : ''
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
              <Link
                href="#institutions"
                className={styles.mobileNavLink}
                onClick={(e) => handleNavClick(e, '#institutions')}
              >
                Institutions
              </Link>
              <Link
                href="#pricing"
                className={styles.mobileNavLink}
                onClick={(e) => handleNavClick(e, '#pricing')}
              >
                Pricing
              </Link>
            </nav>

            <div className={styles.mobileActions}>
              {user ? (
                <a
                  href={getWorkspaceUrl()}
                  className={styles.mobileCtaBtn}
                  onClick={closeMobileMenu}
                >
                  <Sparkles size={15} />
                  <span>Go to Workspace</span>
                  <ArrowRight size={15} />
                </a>
              ) : (
                <>
                  <Link
                    href="/login"
                    className={styles.mobileSignInBtn}
                    onClick={closeMobileMenu}
                  >
                    Log In
                  </Link>
                  <Link
                    href="/login"
                    className={styles.mobileCtaBtn}
                    onClick={closeMobileMenu}
                  >
                    <span>Get Started</span>
                    <ArrowRight size={15} />
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
