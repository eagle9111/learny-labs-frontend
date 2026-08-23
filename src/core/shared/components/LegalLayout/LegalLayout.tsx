'use client';

import React, { ReactNode } from 'react';
import Link from 'next/link';
import styles from './LegalLayout.module.css';

interface TableOfContentItem {
  id: string;
  title: string;
  badge?: string;
}

interface LegalLayoutProps {
  title: string;
  description: string;
  lastUpdated: string;
  version: string;
  activeTab: 'privacy' | 'terms';
  tableOfContents: TableOfContentItem[];
  children: ReactNode;
}

export const LegalLayout: React.FC<LegalLayoutProps> = ({
  title,
  description,
  lastUpdated,
  version,
  activeTab,
  tableOfContents,
  children,
}) => {
  return (
    <div className={styles.pageWrapper}>
      {/* Navigation Header */}
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.brandGroup}>
            <Link href="/" className={styles.brandLogo}>
              Learny Labs
            </Link>
            <span className={styles.brandBadge}>Legal Center</span>
          </div>

          <nav className={styles.navTabs} aria-label="Legal Documents">
            <Link
              href="/privacy"
              className={`${styles.navTab} ${activeTab === 'privacy' ? styles.navTabActive : ''}`}
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className={`${styles.navTab} ${activeTab === 'terms' ? styles.navTabActive : ''}`}
            >
              Terms of Service
            </Link>
          </nav>

          <Link href="/login" className={styles.backBtn}>
            &larr; Back to Login
          </Link>
        </div>
      </header>

      {/* Hero Banner */}
      <section className={styles.heroBanner}>
        <div className={styles.heroContent}>
          <div className={styles.metaBadge}>
            <span className={styles.metaDot}></span>
            Official Compliance & Legal Standards
          </div>
          <h1 className={styles.heroTitle}>{title}</h1>
          <p className={styles.heroSubtitle}>{description}</p>

          <div className={styles.heroMetaBar}>
            <div className={styles.metaItem}>
              <span>Last Revised:</span>
              <strong>{lastUpdated}</strong>
            </div>
            <div className={styles.metaItem}>
              <span>Document Version:</span>
              <strong>{version}</strong>
            </div>
            <div className={styles.metaItem}>
              <span>Jurisdiction:</span>
              <strong>Global / United States</strong>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area with Sticky Sidebar */}
      <div className={styles.mainContainer}>
        {/* Table of Contents Sidebar */}
        <aside className={styles.sidebar}>
          <div className={styles.sidebarSticky}>
            <h3 className={styles.tocTitle}>Table of Contents</h3>
            <ul className={styles.tocList}>
              {tableOfContents.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`} className={styles.tocLink}>
                    <span>{item.title}</span>
                    {item.badge && (
                      <span className={styles.tocBadge}>{item.badge}</span>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Rendered Document Body */}
        <main className={styles.documentBody}>
          {children}
        </main>
      </div>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerLinks}>
            <Link href="/privacy" className={styles.footerLink}>
              Privacy Policy
            </Link>
            <Link href="/terms" className={styles.footerLink}>
              Terms of Service
            </Link>
            <Link href="/login" className={styles.footerLink}>
              Account Portal
            </Link>
            <a href="mailto:privacy@learnylabs.com" className={styles.footerLink}>
              Contact Legal
            </a>
          </div>
          <p className={styles.footerCopyright}>
            &copy; {new Date().getFullYear()} Learny Labs Inc. All rights reserved. Built for secure, AI-powered education.
          </p>
        </div>
      </footer>
    </div>
  );
};
