'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Video } from 'lucide-react';
import { useBentoFeatures } from '../../hooks/useBentoFeatures';
import styles from './BentoFeatures.module.css';

export const BentoFeatures: React.FC = () => {
  const { features } = useBentoFeatures();
  const adaptiveFeature = features[0];
  const recordFeature = features[1];
  const quizFeature = features[2];

  return (
    <div className={styles.wrapper}>
      {/* 1. StudyFetch-Style 3-Card Feature Showcase */}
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
        </motion.div>

        {/* Right: 3-Card Exact StudyFetch Collage with Staggered Entrance Animations */}
        <div className={styles.collageContainer}>
          {/* Card 1: Top Left Card (Adaptive Learning) */}
          <motion.div
            className={`${styles.baseCard} ${styles.adaptiveCard}`}
            initial={{ opacity: 0, x: -35, y: -20, scale: 0.92, rotate: -2 }}
            whileInView={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className={styles.cardMediaLayer}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={adaptiveFeature.imageSrc || '/images/adaptive.jpeg'}
                alt={adaptiveFeature.title}
                className={styles.cardBgImage}
                loading="eager"
              />
            </div>

            {/* Bottom Pill (Centered, Responsive) */}
            <div className={styles.restingBottomPill}>
              <h4 className={styles.pillTitle}>{adaptiveFeature.title}</h4>
            </div>

            {/* Hover State: Clean Theme Palette */}
            <div className={styles.hoverContentLayer}>
              <h3 className={styles.hoverBigTitle}>{adaptiveFeature.title}</h3>
              <p className={styles.hoverDescription}>{adaptiveFeature.detailedDescription}</p>
            </div>
          </motion.div>

          {/* Card 2: Top Right Record Card */}
          <motion.div
            className={`${styles.baseCard} ${styles.recordCard}`}
            initial={{ opacity: 0, x: 35, y: -20, scale: 0.92, rotate: 2 }}
            whileInView={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.7, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className={styles.cardMediaLayer}>
              <div className={styles.centerIconContainer}>
                <div className={styles.iconCircleBox}>
                  <Video size={34} strokeWidth={1.8} className={styles.videoIconSvg} />
                </div>
              </div>
            </div>

            {/* Bottom Pill (Centered, Responsive) */}
            <div className={styles.restingBottomPill}>
              <h4 className={styles.pillTitle}>{recordFeature.title}</h4>
            </div>

            {/* Hover State: Clean Theme Palette */}
            <div className={styles.hoverContentLayer}>
              <h3 className={styles.hoverBigTitle}>{recordFeature.title}</h3>
              <p className={styles.hoverDescription}>{recordFeature.detailedDescription}</p>
            </div>
          </motion.div>

          {/* Card 3: Bottom Overlapping MCQ Card */}
          <motion.div
            className={`${styles.baseCard} ${styles.quizCard}`}
            initial={{ opacity: 0, y: 45, scale: 0.9 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.75, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className={styles.cardMediaLayer}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={quizFeature.imageSrc || '/images/mcq.jpeg'}
                alt={quizFeature.title}
                className={styles.cardBgImage}
                loading="eager"
              />
            </div>

            {/* Bottom Pill (Centered, Responsive) */}
            <div className={styles.restingBottomPill}>
              <h4 className={styles.pillTitle}>{quizFeature.title}</h4>
            </div>

            {/* Hover State: Clean Theme Palette */}
            <div className={styles.hoverContentLayer}>
              <h3 className={styles.hoverBigTitle}>{quizFeature.title}</h3>
              <p className={styles.hoverDescription}>{quizFeature.detailedDescription}</p>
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
