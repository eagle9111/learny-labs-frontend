'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { LANDING_ANIMATION, getLandingTransition } from '../../constants/animation.constants';
import styles from './InstitutionsSection.module.css';

export const InstitutionsSection: React.FC = () => {
  return (
    <section id="institutions" className={styles.sectionContainer}>
      {/* Split Hero: Narrative & Register Action Beside Institutes Image */}
      <div className={styles.heroSplitGrid}>
        {/* Left Column: Text & Register Action */}
        <motion.div
          className={styles.headerColumn}
          initial={LANDING_ANIMATION.initial}
          whileInView={LANDING_ANIMATION.whileInView}
          viewport={LANDING_ANIMATION.viewport}
          transition={getLandingTransition(0)}
        >
          <h2 className={styles.title}>Built for Schools, Academies & Learning Centers.</h2>
          <p className={styles.subtitle}>
            Deploy dedicated Socratic tutors across your classrooms, track student comprehension gaps in real time, and empower educators with actionable learning insights.
          </p>

          <div className={styles.ctaRow}>
            <Link href="/login" className={styles.registerBtn}>
              <span>Register Your Institution</span>
              <ArrowRight size={16} className={styles.btnArrow} />
            </Link>
          </div>
        </motion.div>

        {/* Right Column: Image Card Beside Text */}
        <motion.div
          className={styles.imageColumn}
          initial={LANDING_ANIMATION.initial}
          whileInView={LANDING_ANIMATION.whileInView}
          viewport={LANDING_ANIMATION.viewport}
          transition={getLandingTransition(0.12)}
        >
          <div className={styles.imageCardContainer}>
            <Image
              src="/images/institutes.jpeg"
              alt="Learny Labs for Universities and Institutions"
              width={600}
              height={400}
              className={styles.institutesImage}
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
};
