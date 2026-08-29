'use client';

import React from 'react';
import Image from 'next/image';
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
            className={styles.adaptiveCard}
            initial={{ opacity: 0, x: -40, y: -25, scale: 0.9, rotate: -3 }}
            whileInView={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Resting Media Layer (Image) */}
            <div className={styles.cardMediaLayer}>
              {adaptiveFeature.imageSrc && (
                <Image
                  src={adaptiveFeature.imageSrc}
                  alt={adaptiveFeature.title}
                  fill
                  sizes="(max-width: 1080px) 50vw, 320px"
                  className={styles.cardBgImage}
                  priority
                />
              )}
            </div>

            {/* Resting State Bottom Pill */}
            <div className={styles.restingBottomPill}>
              <h4 className={styles.pillTitle}>{adaptiveFeature.title}</h4>
            </div>

            {/* Hover State: Pure White Background, Black Text, No Badges */}
            <div className={styles.hoverContentLayer}>
              <h3 className={styles.hoverBigTitle}>{adaptiveFeature.title}</h3>
              <p className={styles.hoverDescription}>{adaptiveFeature.detailedDescription}</p>
            </div>
          </motion.div>

          {/* Card 2: Top Right Record Card */}
          <motion.div
            className={styles.recordCard}
            initial={{ opacity: 0, x: 40, y: -25, scale: 0.9, rotate: 3 }}
            whileInView={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.7, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Resting Media Layer (Centered Video Icon) */}
            <div className={styles.cardMediaLayer}>
              <div className={styles.centerIconContainer}>
                <div className={styles.iconCircleBox}>
                  <Video size={36} strokeWidth={1.8} color="#ffffff" />
                </div>
              </div>
            </div>

            {/* Resting State Bottom Pill */}
            <div className={styles.restingBottomPill}>
              <h4 className={styles.pillTitle}>{recordFeature.title}</h4>
            </div>

            {/* Hover State: Pure White Background, Black Text, No Badges */}
            <div className={styles.hoverContentLayer}>
              <h3 className={styles.hoverBigTitle}>{recordFeature.title}</h3>
              <p className={styles.hoverDescription}>{recordFeature.detailedDescription}</p>
            </div>
          </motion.div>

          {/* Card 3: Bottom Overlapping MCQ Card */}
          <motion.div
            className={styles.quizCard}
            initial={{ opacity: 0, y: 55, scale: 0.88 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.75, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Resting Media Layer (MCQ Image) */}
            <div className={styles.cardMediaLayer}>
              {quizFeature.imageSrc && (
                <Image
                  src={quizFeature.imageSrc}
                  alt={quizFeature.title}
                  fill
                  sizes="(max-width: 1080px) 50vw, 320px"
                  className={styles.cardBgImage}
                  priority
                />
              )}
            </div>

            {/* Resting State Bottom Pill */}
            <div className={styles.restingBottomPill}>
              <h4 className={styles.pillTitle}>{quizFeature.title}</h4>
            </div>

            {/* Hover State: Pure White Background, Black Text, No Badges */}
            <div className={styles.hoverContentLayer}>
              <h3 className={styles.hoverBigTitle}>{quizFeature.title}</h3>
              <p className={styles.hoverDescription}>{quizFeature.detailedDescription}</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Massive 2-Line "Never fail again." Wordmark on Deep Midnight Canvas */}
      <section className={styles.fullScreenTextSection}>
        {/* Subtle geometric grid texture */}
        <div className={styles.textBgGrid} />

        <motion.h2
          className={styles.extraLargeStatement}
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.75, ease: 'easeOut' }}
        >
          <span className={styles.statementLine}>Never fail</span>
          <span className={styles.statementLine}>again.</span>
        </motion.h2>
      </section>
    </div>
  );
};
