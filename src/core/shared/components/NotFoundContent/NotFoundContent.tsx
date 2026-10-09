'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';
import learnyLabsLogo from '@/assets/logo/learny_labs_icon.png';
import { useNotFound } from '@/core/hooks/useNotFound';
import styles from './NotFoundContent.module.css';

export const NotFoundContent: React.FC = () => {
  const {
    workspaceHref,
    homeHref,
    handleGoBack,
  } = useNotFound();

  return (
    <div className={styles.fullscreenContainer}>
      {/* Top Brand Header with True Brand Logo */}
      <header className={styles.brandHeader}>
        <Link href={homeHref} className={styles.brandLogo}>
          <Image
            src={learnyLabsLogo}
            alt="Learny Labs"
            width={28}
            height={28}
            className={styles.brandLogoImage}
          />
          <span>Learny Labs</span>
        </Link>
      </header>

      {/* Main Stage */}
      <main className={styles.mainStage}>
        {/* Left Column: Typography and Action */}
        <div className={styles.leftContent}>
          <h1 className={styles.errorCode}>404</h1>

          <h2 className={styles.title}>A page we haven’t found.</h2>

          <p className={styles.description}>
            The lesson, document, or workspace view you are searching for doesn&apos;t exist,
            has been relocated, or the URL might have a typo.
          </p>

          <div className={styles.actionsRow}>
            {/* The ONLY navigation action: Go back */}
            <button
              type="button"
              className={styles.backButton}
              onClick={handleGoBack}
            >
              <ArrowLeft size={18} />
              <span>Go back</span>
            </button>
          </div>
        </div>

        {/* Right Column: Transparent Cartoon Character PNG (No background) */}
        <div className={styles.rightIllustration}>
          <div className={styles.characterImageWrapper}>
            <Image
              src="/images/learning-sculpture.webp"
              alt="An open notebook with learning ideas"
              width={420}
              height={420}
              sizes="(max-width: 768px) 90vw, 420px"
              className={styles.characterImage}
            />
          </div>
        </div>
      </main>

      {/* Clean Global-Style Footer Bar */}
      <footer className={styles.bottomBar}>
        <span className={styles.copyrightText}>
          &copy; {new Date().getFullYear()} Learny Labs. All rights reserved.
        </span>

        <div className={styles.footerLinks}>
          <Link href={workspaceHref} className={styles.footerLink}>
            Sessions
          </Link>
          <span className={styles.footerDivider}>/</span>
          <Link
            href="/privacy"
            className={styles.footerLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            Privacy Policy
          </Link>
          <span className={styles.footerDivider}>/</span>
          <Link
            href="/terms"
            className={styles.footerLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            Terms of Service
          </Link>
          <span className={styles.footerDivider}>/</span>
          <Link href={homeHref} className={styles.footerLink}>
            Home
          </Link>
        </div>
      </footer>
    </div>
  );
};

export default NotFoundContent;
