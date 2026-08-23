'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import fullLogoImg from '@/assets/logo/leary-labs-full-logo.png';
import styles from './BrandFullLogo.module.css';

interface BrandFullLogoProps {
  href?: string;
}

export const BrandFullLogo: React.FC<BrandFullLogoProps> = ({ href = '/' }) => {
  const content = (
    <div className={styles.innerLogoBox}>
      <Image
        src={fullLogoImg}
        alt="Learny Labs"
        className={styles.logoImg}
        width={460}
        height={130}
        priority
      />
    </div>
  );

  if (href) {
    return (
      <Link href={href} className={styles.linkWrapper}>
        {content}
      </Link>
    );
  }

  return content;
};
