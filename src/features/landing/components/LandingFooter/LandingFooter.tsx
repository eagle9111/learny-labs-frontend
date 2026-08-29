'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import styles from './LandingFooter.module.css';

export const LandingFooter: React.FC = () => {
  return (
    <footer className={styles.footerContainer}>
      {/* 1. Giant Brand Typography (Fitted Edge-to-Edge) */}
      <div className={styles.giantTitleWrap}>
        <motion.span
          className={styles.giantBrandText}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          LEARNY LABS
        </motion.span>
      </div>

      {/* 2. Professional Clean Bottom Bar (No Badges) */}
      <div className={styles.bottomBar}>
        <span className={styles.copyrightText}>
          © 2026 Learny Labs. All rights reserved.
        </span>

        <div className={styles.linksRow}>
          <Link
            href="/privacy"
            className={styles.footerLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            Privacy Policy
          </Link>
          <span className={styles.divider}>/</span>
          <Link
            href="/terms"
            className={styles.footerLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            Terms of Service
          </Link>
          <span className={styles.divider}>/</span>
          <Link href="/login" className={styles.footerLink}>
            Portal
          </Link>
        </div>
      </div>
    </footer>
  );
};
