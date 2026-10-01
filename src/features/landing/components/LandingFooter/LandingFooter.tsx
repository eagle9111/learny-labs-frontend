'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { FooterContactForm } from '../FooterContactForm/FooterContactForm';
import { TypewriterText } from '../TypewriterText/TypewriterText';
import { LANDING_ANIMATION, getLandingTransition } from '../../constants/animation.constants';
import styles from './LandingFooter.module.css';

export const LandingFooter: React.FC = () => {
  return (
    <footer id="contact" className={styles.footerContainer}>
      {/* 1. Support / Contact Form Section */}
      <div className={styles.contactSection}>
        <div className={styles.contactSplitGrid}>
          {/* Left Column: Heading & Subtitle */}
          <motion.div
            className={styles.contactInfoCol}
            initial={LANDING_ANIMATION.initial}
            whileInView={LANDING_ANIMATION.whileInView}
            viewport={LANDING_ANIMATION.viewport}
            transition={getLandingTransition(0)}
          >
            <h2 className={styles.contactTitle}>
              Have questions or need assistance?
            </h2>
            <p className={styles.contactSubtitle}>
              <TypewriterText
                text="Reach out to our team directly. Whether you have questions about our plans, feedback on our Socratic engine, or need technical support, we're here to help."
                speed={8}
                delay={40}
              />
            </p>
          </motion.div>

          {/* Right Column: Embedded Support Form Card */}
          <motion.div
            className={styles.formCol}
            initial={LANDING_ANIMATION.initial}
            whileInView={LANDING_ANIMATION.whileInView}
            viewport={LANDING_ANIMATION.viewport}
            transition={getLandingTransition(0.12)}
          >
            <FooterContactForm />
          </motion.div>
        </div>
      </div>

      {/* 2. Giant Brand Typography (Fitted Edge-to-Edge) */}
      <div className={styles.giantTitleWrap}>
        <motion.span
          className={styles.giantBrandText}
          initial={LANDING_ANIMATION.initial}
          whileInView={LANDING_ANIMATION.whileInView}
          viewport={LANDING_ANIMATION.viewport}
          transition={getLandingTransition(0.1)}
        >
          LEARNY LABS
        </motion.span>
      </div>

      {/* 3. Professional Clean Bottom Bar */}
      <div className={styles.bottomBar}>
        <span className={styles.copyrightText}>
          <span className={styles.fullCopyright}>© 2026 Learny Labs. All rights reserved.</span>
          <span className={styles.shortCopyright}>© 2026 Learny Labs</span>
        </span>

        <nav className={styles.linksRow} aria-label="Footer navigation">
          <Link href="/#features" className={styles.footerLink}>
            Features
          </Link>
          <span className={styles.divider}>/</span>
          <Link href="/pricing" className={styles.footerLink}>
            Pricing
          </Link>
          <span className={styles.divider}>/</span>
          <Link
            href="/privacy"
            className={styles.footerLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className={styles.fullLabel}>Privacy Policy</span>
            <span className={styles.shortLabel}>Privacy</span>
          </Link>
          <span className={styles.divider}>/</span>
          <Link
            href="/terms"
            className={styles.footerLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className={styles.fullLabel}>Terms of Service</span>
            <span className={styles.shortLabel}>Terms</span>
          </Link>
          <span className={styles.divider}>/</span>
          <Link
            href="/refund"
            className={styles.footerLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className={styles.fullLabel}>Refund Policy</span>
            <span className={styles.shortLabel}>Refund</span>
          </Link>
          <span className={styles.divider}>/</span>
          <Link href="/contact" className={styles.footerLink}>
            <span className={styles.fullLabel}>Contact &amp; Support</span>
            <span className={styles.shortLabel}>Contact</span>
          </Link>
          <span className={styles.divider}>/</span>
          <Link href="/login" className={styles.footerLink}>
            Portal
          </Link>
        </nav>
      </div>
    </footer>
  );
};
