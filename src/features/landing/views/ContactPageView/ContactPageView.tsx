'use client';

import React from 'react';
import { LandingNavbar } from '../../components/LandingNavbar/LandingNavbar';
import { LandingFooter } from '../../components/LandingFooter/LandingFooter';
import styles from './ContactPageView.module.css';

export const ContactPageView: React.FC = () => {
  return (
    <div className={styles.pageContainer}>
      <LandingNavbar />

      <main className={styles.mainContent}>
        <LandingFooter />
      </main>
    </div>
  );
};
