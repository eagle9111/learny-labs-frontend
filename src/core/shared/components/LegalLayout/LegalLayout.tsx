'use client';

import React, { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import styles from './LegalLayout.module.css';

interface LegalLayoutProps {
  title: string;
  description: string;
  lastUpdated: string;
  activeTab: 'privacy' | 'terms';
  children: ReactNode;
}

export const LegalLayout: React.FC<LegalLayoutProps> = ({
  title,
  description,
  lastUpdated,
  activeTab,
  children,
}) => {
  return (
    <div className={styles.pageWrapper}>
      {/* 1. Apple-Style Minimal Sticky Navbar */}
      <header className={styles.navHeader}>
        <div className={styles.navInner}>
          <Link href="/" className={styles.backHomeBtn}>
            <ArrowLeft size={16} />
            <span>Learny Labs</span>
          </Link>

          <nav className={styles.tabToggle} aria-label="Legal document switcher">
            <Link
              href="/privacy"
              className={`${styles.tabBtn} ${
                activeTab === 'privacy' ? styles.tabBtnActive : ''
              }`}
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className={`${styles.tabBtn} ${
                activeTab === 'terms' ? styles.tabBtnActive : ''
              }`}
            >
              Terms of Use
            </Link>
          </nav>
        </div>
      </header>

      {/* 2. Apple-Style Single Scrolling Document Container */}
      <main className={styles.documentContainer}>
        {/* Document Header */}
        <div className={styles.documentHeader}>
          <span className={styles.documentKicker}>Legal Document</span>
          <h1 className={styles.documentTitle}>{title}</h1>
          <p className={styles.documentDescription}>{description}</p>
          <div className={styles.metaRow}>
            <span>Last Updated: {lastUpdated}</span>
            <span>•</span>
            <span>Global Terms &amp; Compliance</span>
          </div>
        </div>

        <hr className={styles.headerDivider} />

        {/* Document Content */}
        <article className={styles.documentContent}>
          {children}
        </article>
      </main>

      {/* 3. Apple-Style Minimal Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerLinks}>
            <Link href="/" className={styles.footerLink}>Home</Link>
            <span className={styles.footerDot}>/</span>
            <Link href="/privacy" className={styles.footerLink}>Privacy Policy</Link>
            <span className={styles.footerDot}>/</span>
            <Link href="/terms" className={styles.footerLink}>Terms of Use</Link>
            <span className={styles.footerDot}>/</span>
            <Link href="/login" className={styles.footerLink}>Sign In</Link>
          </div>
          <p className={styles.copyrightText}>
            Copyright &copy; {new Date().getFullYear()} Learny Labs Inc. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};
