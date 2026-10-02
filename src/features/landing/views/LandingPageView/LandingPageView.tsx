'use client';

import React from 'react';
import { LandingNavbar } from '../../components/LandingNavbar/LandingNavbar';
import { LandingHero } from '../../components/LandingHero/LandingHero';
import { BentoFeatures } from '../../components/BentoFeatures/BentoFeatures';
import { WhyLearnyLabs } from '../../components/WhyLearnyLabs/WhyLearnyLabs';
import { TapCalloutBanner } from '../../components/TapCalloutBanner/TapCalloutBanner';
import { PricingSection } from '../../components/PricingSection/PricingSection';
import { FAQSection } from '../../components/FAQSection/FAQSection';
import { LandingFooter } from '../../components/LandingFooter/LandingFooter';
import styles from './LandingPageView.module.css';

export const LandingPageView: React.FC = () => {
  return (
    <div className={styles.pageContainer}>
      {/* Tap-Style Atmospheric Background Blobs */}
      <div className={styles.ambientBlobContainer} aria-hidden="true">
        <div className={styles.blobRight} />
        <div className={styles.blobLeft} />
        <div className={styles.blobBottom} />
      </div>

      {/* Floating Modern Marketing Navbar */}
      <LandingNavbar />

      {/* Marketing Page Sections */}
      <main className={styles.mainContent}>
        <LandingHero />
        <BentoFeatures />
        <WhyLearnyLabs />
        <TapCalloutBanner />
        <PricingSection />
        <FAQSection />
      </main>

      {/* Full-Screen Brand Footer */}
      <LandingFooter />
    </div>
  );
};


