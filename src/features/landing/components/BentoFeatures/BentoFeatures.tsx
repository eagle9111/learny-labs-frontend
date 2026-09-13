'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Video } from 'lucide-react';
import { useBentoFeatures } from '../../hooks/useBentoFeatures';
import { TypewriterText } from '../TypewriterText/TypewriterText';
import { ACE_FEATURES, AceFeatureItem } from '../../constants/ace-features.constants';
import { LANDING_ANIMATION, getLandingTransition } from '../../constants/animation.constants';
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
          initial={LANDING_ANIMATION.initial}
          whileInView={LANDING_ANIMATION.whileInView}
          viewport={LANDING_ANIMATION.viewport}
          transition={getLandingTransition(0)}
        >
          <h2 className={styles.mainTitle}>
            The trusted learning platform for students.
          </h2>
          <p className={styles.headlineSubtitle}>
            <TypewriterText
              text="From conversational real-time voice tutoring to interactive visual simulations, Learny Labs empowers students with personalized Socratic learning that never gets tired."
              speed={8}
              delay={40}
            />
          </p>
        </motion.div>

        {/* Right: 3-Column Staggered Bento Gallery (Matches ElevenLabs Showcase Layout) */}
        <div className={styles.galleryContainer}>
          {/* Column 1 */}
          <motion.div
            className={styles.galleryCol1}
            initial={LANDING_ANIMATION.initial}
            whileInView={LANDING_ANIMATION.whileInView}
            viewport={LANDING_ANIMATION.viewport}
            transition={getLandingTransition(0.1)}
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
            initial={LANDING_ANIMATION.initial}
            whileInView={LANDING_ANIMATION.whileInView}
            viewport={LANDING_ANIMATION.viewport}
            transition={getLandingTransition(0.18)}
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
            initial={LANDING_ANIMATION.initial}
            whileInView={LANDING_ANIMATION.whileInView}
            viewport={LANDING_ANIMATION.viewport}
            transition={getLandingTransition(0.26)}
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

      {/* 2. Massive "Ace every subject." on Deep Midnight Canvas */}
      <section
        id="ace-every-subject"
        data-hide-nav="true"
        className={styles.fullScreenTextSection}
      >
        {/* Big On Top: Monumental Statement */}
        <div className={styles.aceTopBlock}>
          <motion.h2
            className={styles.extraLargeStatement}
            initial={LANDING_ANIMATION.initial}
            whileInView={LANDING_ANIMATION.whileInView}
            viewport={LANDING_ANIMATION.viewport}
            transition={getLandingTransition(0.1)}
          >
            <span className={styles.statementLine}>Ace every</span>
            <span className={styles.statementLine}>subject.</span>
          </motion.h2>
        </div>

        {/* On Scroll: Small, Clean, Well-Separated Feature Cards */}
        <div className={styles.aceCardsBlock}>
          <div className={styles.aceCardsGrid}>
            {ACE_FEATURES.map((item: AceFeatureItem, idx: number) => (
              <motion.div
                key={item.id}
                className={styles.aceSmallCard}
                initial={LANDING_ANIMATION.initial}
                whileInView={LANDING_ANIMATION.whileInView}
                viewport={LANDING_ANIMATION.viewport}
                transition={getLandingTransition(0.06 * idx)}
              >
                <h3 className={styles.aceCardTitle}>{item.title}</h3>
                <p className={styles.aceCardDesc}>{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};


