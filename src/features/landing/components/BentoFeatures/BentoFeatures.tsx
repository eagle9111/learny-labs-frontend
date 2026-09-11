'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Video } from 'lucide-react';
import { useBentoFeatures } from '../../hooks/useBentoFeatures';
import styles from './BentoFeatures.module.css';

export const BentoFeatures: React.FC = () => {
  const { showcase } = useBentoFeatures();

  return (
    <div className={styles.wrapper}>
      {/* 1. Staggered 3-Column Showcase Section */}
      <section id="features" className={styles.sectionContainer}>
        {/* Left: Editorial Headline */}
        <motion.div
          className={styles.headlineColumn}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          <h2 className={styles.mainTitle}>
            The trusted AI learning platform for students.
          </h2>
          <p className={styles.headlineSubtitle}>
            From conversational real-time voice tutoring to interactive chalkboard simulations,
            Learny Labs empowers students with personalized Socratic learning that never gets tired.
          </p>
        </motion.div>

        {/* Right: 3-Column Staggered Bento Gallery (Matches ElevenLabs Showcase Layout) */}
        <div className={styles.galleryContainer}>
          {/* Column 1 */}
          <motion.div
            className={styles.galleryCol1}
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }}
          >
            {/* Top Amber Gradient Card: Screen & Audio Recording */}
            <div className={styles.gradientCard}>
              <div className={styles.recordIconBox}>
                <Video size={22} className={styles.recordIcon} />
              </div>
              <div className={styles.cardTextGroup}>
                <h3 className={styles.cardTitle}>{showcase.col1Top.title}</h3>
                <p className={styles.cardSubtitle}>{showcase.col1Top.subtitle}</p>
              </div>
            </div>

            {/* Bottom Offset Peeking Card */}
            <div className={styles.peekCardCol1} aria-hidden="true" />
          </motion.div>

          {/* Column 2: Staggered Down (Adaptive Learning) */}
          <motion.div
            className={styles.galleryCol2}
            initial={{ opacity: 0, y: 36 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, delay: 0.22, ease: 'easeOut' }}
          >
            {/* Full-Bleed Portrait Card */}
            <div className={styles.portraitCard}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={showcase.col2.imageSrc || '/images/adaptive.jpeg'}
                alt={showcase.col2.imageAlt || 'Adaptive Learning'}
                className={styles.portraitImage}
                loading="lazy"
              />
              <div className={styles.cardScrim}>
                <div className={styles.cardTextGroup}>
                  <h3 className={styles.cardTitle}>{showcase.col2.title}</h3>
                  <p className={styles.cardSubtitle}>{showcase.col2.subtitle}</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Column 3: Staggered (Smart MCQ Quizzes) */}
          <motion.div
            className={styles.galleryCol3}
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.34, ease: 'easeOut' }}
          >
            {/* Top Rounded Pill Card */}
            <div className={styles.pillCardCol3} aria-hidden="true" />

            {/* Bottom Portrait Card: Smart MCQ Quizzes */}
            <div className={styles.portraitCard}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={showcase.col3Bottom.imageSrc || '/images/mcq.jpeg'}
                alt={showcase.col3Bottom.imageAlt || 'Smart MCQ Quizzes'}
                className={styles.portraitImage}
                loading="lazy"
              />
              <div className={styles.cardScrim}>
                <div className={styles.cardTextGroup}>
                  <h3 className={styles.cardTitle}>{showcase.col3Bottom.title}</h3>
                  <p className={styles.cardSubtitle}>{showcase.col3Bottom.subtitle}</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Massive 2-Line "Ace every subject." Wordmark on Deep Midnight Canvas */}
      <section className={styles.fullScreenTextSection}>
        <div className={styles.textBgGrid} />

        <motion.h2
          className={styles.extraLargeStatement}
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.75, ease: 'easeOut' }}
        >
          <span className={styles.statementLine}>Ace every</span>
          <span className={styles.statementLine}>subject.</span>
        </motion.h2>
      </section>
    </div>
  );
};
