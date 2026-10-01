'use client';

import React from 'react';
import Link from 'next/link';
import { usePaymentFunds } from '../../hooks/usePaymentFunds';
import styles from './CreditPill.module.css';

interface CreditPillProps {
  className?: string;
}

export const CreditPill: React.FC<CreditPillProps> = ({ className }) => {
  const { credits } = usePaymentFunds();

  return (
    <Link
      href="/pricing"
      target="_blank"
      rel="noopener noreferrer"
      className={`${styles.creditPillBtn} ${className || ''}`}
      title={`${credits.toLocaleString()} Credits. Click to view credit packs & top up in a new tab.`}
      aria-label="View credits and open pricing screen in a new tab"
    >
      <span className={styles.creditAmount}>{credits.toLocaleString()}</span>
      <span className={styles.creditLabel}>Credits</span>
      <span className={styles.plusBadge}>+</span>
    </Link>
  );
};
