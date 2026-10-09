'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { LANDING_ANIMATION, getLandingTransition } from '../../constants/animation.constants';
import styles from './TapCalloutBanner.module.css';

export const TapCalloutBanner: React.FC = () => {
  return (
    <section className={styles.bannerSection} aria-label="Call to action">
      <motion.div
        className={styles.bannerContainer}
        initial={LANDING_ANIMATION.initial}
        whileInView={LANDING_ANIMATION.whileInView}
        viewport={LANDING_ANIMATION.viewport}
        transition={getLandingTransition(0)}
      >
        <h2 className={styles.bannerTitle}>
          Built for anyone ready to learn deeply.
        </h2>

        <p className={styles.bannerSubtitle}>
          Step into 1-on-1 voice tutoring where your questions are never rushed and complex concepts are mastered step by step.
        </p>

        <div className={styles.actionWrap}>
          <Link href="/login" className={styles.primaryCtaBtn}>
            <span>Start learning today</span>
            <ArrowRight size={15} className={styles.btnArrow} />
          </Link>
        </div>
      </motion.div>
    </section>
  );
};
