'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import iconImg from '@/assets/logo/learny_labs_icon.png';
import styles from './Logo.module.css';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  theme?: 'light' | 'dark';
  withText?: boolean;
  href?: string;
}

export const Logo: React.FC<LogoProps> = ({
  size = 'md',
  theme = 'light',
  withText = true,
  href = '/',
}) => {
  const sizeClass =
    size === 'sm' ? styles.sizeSm : size === 'lg' ? styles.sizeLg : styles.sizeMd;

  const imageDimension = size === 'sm' ? 28 : size === 'lg' ? 54 : 40;

  const content = (
    <div className={`${styles.logoContainer} ${sizeClass}`}>
      <Image
        src={iconImg}
        alt="Learny Labs Icon"
        width={imageDimension}
        height={imageDimension}
        className={styles.logoImage}
        priority
      />

      {withText && (
        <span
          className={`${styles.logoText} ${theme === 'dark' ? styles.logoTextDark : ''}`}
        >
          Learny Labs
        </span>
      )}
    </div>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
};
