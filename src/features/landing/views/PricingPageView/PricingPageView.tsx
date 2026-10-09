'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { LandingNavbar } from '../../components/LandingNavbar/LandingNavbar';
import { PricingSection } from '../../components/PricingSection/PricingSection';
import { FAQSection } from '../../components/FAQSection/FAQSection';
import { LandingFooter } from '../../components/LandingFooter/LandingFooter';
import { LANDING_ANIMATION, getLandingTransition } from '../../constants/animation.constants';
import styles from './PricingPageView.module.css';

export const PricingPageView: React.FC = () => {
  return (
    <div className={styles.pageContainer}>
      <LandingNavbar solid={true} />

      <main className={styles.mainContent}>
        {/* Clean Editorial Header (No Badges, No Icons) */}
        <header className={styles.heroHeader}>
          <motion.h1
            className={styles.title}
            initial={LANDING_ANIMATION.initial}
            animate={LANDING_ANIMATION.animate}
            transition={getLandingTransition(0)}
          >
            Simple, pay-as-you-go credits.
          </motion.h1>

          <motion.p
            className={styles.subtitle}
            initial={LANDING_ANIMATION.initial}
            animate={LANDING_ANIMATION.animate}
            transition={getLandingTransition(0.08)}
          >
            Purchase flexible credit packs for live Socratic voice tutoring and on-demand MCQ question generation, with every account protected by a 4,000,000 daily token fair-use budget.
          </motion.p>
        </header>

        {/* Main Interactive Pricing Section */}
        <PricingSection hideTitle={true} isStandalone={true} />

        {/* Pricing FAQs */}
        <FAQSection variant="pricing" />
      </main>

      <LandingFooter />
    </div>
  );
};
