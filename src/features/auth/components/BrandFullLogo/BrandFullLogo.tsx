'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import iconImg from '@/assets/logo/learny_labs_icon.png';
import { useLandingNavigation } from '@/core/hooks/useLandingNavigation';
import styles from './BrandFullLogo.module.css';

interface BrandFullLogoProps {
  href?: string;
}

export const BrandFullLogo: React.FC<BrandFullLogoProps> = ({ href = '/' }) => {
  const { navigateToHome } = useLandingNavigation();

  const content = (
    <div className={styles.innerLogoBox}>
      <Image
        src={iconImg}
        alt="Learny Labs Icon"
        className={styles.logoImg}
        width={38}
        height={38}
        priority
      />
      <span className={styles.brandTitle}>Learny Labs</span>
    </div>
  );

  if (href) {
    if (href === '/') {
      return (
        <a href="/" onClick={navigateToHome} className={styles.linkWrapper}>
          {content}
        </a>
      );
    }

    return (
      <Link href={href} className={styles.linkWrapper}>
        {content}
      </Link>
    );
  }

  return content;
};
