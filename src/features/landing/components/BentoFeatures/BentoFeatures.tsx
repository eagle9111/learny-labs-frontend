'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useBentoFeatures, BentoShowcaseItem } from '../../hooks/useBentoFeatures';
import { ACE_FEATURES, AceFeatureItem } from '../../constants/ace-features.constants';
import { LANDING_ANIMATION, getLandingTransition } from '../../constants/animation.constants';
import styles from './BentoFeatures.module.css';

export const BentoFeatures: React.FC = () => {
  const { cards } = useBentoFeatures();

  return (
    <div className={styles.wrapper}>
      {/* 1. Staggered 3-Card Showcase Gallery */}
      <section id="features" className={styles.sectionContainer}>
        {/* Editorial Section Header (No Badges) */}
        <motion.div
          className={styles.headerBlock}
          initial={LANDING_ANIMATION.initial}
          whileInView={LANDING_ANIMATION.whileInView}
          viewport={LANDING_ANIMATION.viewport}
          transition={getLandingTransition(0)}
        >
          <h2 className={styles.mainTitle}>
            The personal learning platform built for curiosity and mastery.
          </h2>
          <p className={styles.mainSubtitle}>
            Personalized voice tutoring, dynamic board visuals, and step-by-step problem sets calibrated to your pace.
          </p>
        </motion.div>

        {/* Staggered 3-Column Gallery (ElevenLabs Signature Structure) */}
        <div className={styles.staggeredGrid}>
          {/* Column 1: Top Card + Bottom Light Accent Tile */}
          <div className={styles.staggerCol}>
            <motion.div
              className={styles.portraitCard}
              initial={LANDING_ANIMATION.initial}
              whileInView={LANDING_ANIMATION.whileInView}
              viewport={LANDING_ANIMATION.viewport}
              transition={getLandingTransition(0)}
              whileHover={{ y: -6, transition: { duration: 0.25 } }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cards[0].imageSrc}
                alt={cards[0].imageAlt}
                className={styles.portraitImage}
                loading="lazy"
              />
              <div className={styles.cardScrim}>
                <div className={styles.cardTextGroup}>
                  <h3 className={styles.cardTitle}>{cards[0].title}</h3>
                  <p className={styles.cardSubtitle}>{cards[0].subtitle}</p>
                </div>
              </div>
            </motion.div>
            <div className={styles.accentTile} aria-hidden="true" />
          </div>

          {/* Column 2: Tall Center Card (Dominant Focus on Student Face) */}
          <div className={`${styles.staggerCol} ${styles.staggerColCenter}`}>
            <motion.div
              className={`${styles.portraitCard} ${styles.tallCenterCard}`}
              initial={LANDING_ANIMATION.initial}
              whileInView={LANDING_ANIMATION.whileInView}
              viewport={LANDING_ANIMATION.viewport}
              transition={getLandingTransition(0.08)}
              whileHover={{ y: -6, transition: { duration: 0.25 } }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cards[1].imageSrc}
                alt={cards[1].imageAlt}
                className={styles.portraitImage}
                loading="lazy"
              />
              <div className={styles.cardScrim}>
                <div className={styles.cardTextGroup}>
                  <h3 className={styles.cardTitle}>{cards[1].title}</h3>
                  <p className={styles.cardSubtitle}>{cards[1].subtitle}</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Column 3: Top Light Accent Tile + Bottom Card */}
          <div className={styles.staggerCol}>
            <div className={styles.accentTile} aria-hidden="true" />
            <motion.div
              className={styles.portraitCard}
              initial={LANDING_ANIMATION.initial}
              whileInView={LANDING_ANIMATION.whileInView}
              viewport={LANDING_ANIMATION.viewport}
              transition={getLandingTransition(0.16)}
              whileHover={{ y: -6, transition: { duration: 0.25 } }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cards[2].imageSrc}
                alt={cards[2].imageAlt}
                className={styles.portraitImage}
                loading="lazy"
              />
              <div className={styles.cardScrim}>
                <div className={styles.cardTextGroup}>
                  <h3 className={styles.cardTitle}>{cards[2].title}</h3>
                  <p className={styles.cardSubtitle}>{cards[2].subtitle}</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. "Ace every subject." Section on Midnight Surface */}
      <section
        id="ace-every-subject"
        className={styles.aceSection}
      >
        <div className={styles.aceHeaderBlock}>
          <motion.h2
            className={styles.aceTitle}
            initial={LANDING_ANIMATION.initial}
            whileInView={LANDING_ANIMATION.whileInView}
            viewport={LANDING_ANIMATION.viewport}
            transition={getLandingTransition(0.1)}
          >
            Ace every subject.
          </motion.h2>
        </div>

        <div className={styles.aceCardsGrid}>
          {ACE_FEATURES.map((item: AceFeatureItem, idx: number) => (
            <motion.div
              key={item.id}
              className={styles.aceSmallCard}
              initial={LANDING_ANIMATION.initial}
              whileInView={LANDING_ANIMATION.whileInView}
              viewport={LANDING_ANIMATION.viewport}
              transition={getLandingTransition(0.06 * idx)}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
            >
              <h3 className={styles.aceCardTitle}>{item.title}</h3>
              <p className={styles.aceCardDesc}>{item.description}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
};
