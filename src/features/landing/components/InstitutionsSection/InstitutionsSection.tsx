'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import styles from './InstitutionsSection.module.css';

export const InstitutionsSection: React.FC = () => {
  return (
    <section id="institutions" className={styles.sectionContainer}>
      {/* Split Hero: Narrative & Register Action Beside Institutes Image */}
      <div className={styles.heroSplitGrid}>
        {/* Left Column: Text & Register Action */}
        <motion.div
          className={styles.headerColumn}
          initial={{ opacity: 0, x: -25 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          <h2 className={styles.title}>Built for Schools, Academies & Learning Centers.</h2>
          <p className={styles.subtitle}>
            Deploy dedicated Socratic AI tutors across your classrooms, track student comprehension gaps in real time, and empower educators with actionable learning insights.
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
          initial={{ opacity: 0, x: 25 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: 'easeOut', delay: 0.1 }}
        >
          <div className={styles.imageCardContainer}>
            <Image
              src="/images/institutes.jpeg"
              alt="Learny Labs for Universities and Institutions"
              width={600}
              height={400}
              className={styles.institutesImage}
              priority
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
};
