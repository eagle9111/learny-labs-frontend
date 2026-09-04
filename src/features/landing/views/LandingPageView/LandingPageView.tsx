'use client';

import React from 'react';
import { LandingNavbar } from '../../components/LandingNavbar/LandingNavbar';
import { LandingHero } from '../../components/LandingHero/LandingHero';
import { BentoFeatures } from '../../components/BentoFeatures/BentoFeatures';
import { WhyLearnyLabs } from '../../components/WhyLearnyLabs/WhyLearnyLabs';
import { InstitutionsSection } from '../../components/InstitutionsSection/InstitutionsSection';
import { PricingSection } from '../../components/PricingSection/PricingSection';
import { FAQSection } from '../../components/FAQSection/FAQSection';
import { LandingFooter } from '../../components/LandingFooter/LandingFooter';
import styles from './LandingPageView.module.css';

export const LandingPageView: React.FC = () => {
  return (
    <div className={styles.pageContainer}>
      {/* Floating Modern Marketing Navbar */}
      <LandingNavbar />

      {/* Marketing Page Sections */}
      <main className={styles.mainContent}>
        <LandingHero />
        <BentoFeatures />
        <WhyLearnyLabs />
        {/* <InstitutionsSection /> */}
        <PricingSection />
        <FAQSection />
      </main>

      {/* Full-Screen Brand Footer */}
      <LandingFooter />
    </div>
  );
};


