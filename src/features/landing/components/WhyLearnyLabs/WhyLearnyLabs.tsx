'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Volume2,
  Play,
  Square,
  Loader2,
} from 'lucide-react';
import {
  useWhyLearnyLabs,
  LanguageVoiceOption,
  SubFeatureItem,
} from '../../hooks/useWhyLearnyLabs';
import { TypewriterText } from '../TypewriterText/TypewriterText';
import { LANDING_ANIMATION, getLandingTransition } from '../../constants/animation.constants';
import styles from './WhyLearnyLabs.module.css';

export const WhyLearnyLabs: React.FC = () => {
  const {
    activeLanguage,
    selectLanguage,
    currentLanguageSample,
    availableLanguages,
    subFeatures,
    isPlaying,
    isAudioLoading,
    togglePlayCurrentVoice,
  } = useWhyLearnyLabs();

  return (
    <section id="why-learny-labs" className={styles.sectionContainer}>
      {/* Section Header */}
      <motion.div
        className={styles.header}
        initial={LANDING_ANIMATION.initial}
        whileInView={LANDING_ANIMATION.whileInView}
        viewport={LANDING_ANIMATION.viewport}
        transition={getLandingTransition(0)}
      >
        <h2 className={styles.title}>
          The tutor built around how your mind works.
        </h2>
        <p className={styles.subtitle}>
          <TypewriterText
            text="Multimodal intelligence designed to adapt to your personality, pace, and language."
            speed={8}
            delay={40}
          />
        </p>
      </motion.div>

      {/* 1. Large High-End Voice Showcase Stage */}
      <motion.div
        className={styles.mainShowcaseScreen}
        initial={LANDING_ANIMATION.initial}
        whileInView={LANDING_ANIMATION.whileInView}
        viewport={LANDING_ANIMATION.viewport}
        transition={getLandingTransition(0.1)}
      >
        {/* Clean Screen Top Bar */}
        <div className={styles.screenHeader}>
          <div className={styles.voiceMetaLeft}>

            <span className={styles.voiceStatusText}>
              Multilingual Voice Tutor
            </span>
          </div>
          <Volume2 size={18} className={styles.volumeIcon} />
        </div>

        {/* 24-Bar Soundwave Equalizer */}
        <div
          className={`${styles.audioWaveContainer} ${isPlaying ? styles.audioWavePlaying : styles.audioWaveStatic
            }`}
        >
          {Array.from({ length: 24 }).map((_, i) => (
            <div
              key={i}
              className={`${styles.waveBar} ${styles[`bar${(i % 12) + 1}`]}`}
            />
          ))}
        </div>

        {/* Large Socratic Speech Quote Bubble */}
        <div className={styles.speechBox}>
          <p
            className={`${styles.speechText} ${activeLanguage === 'ar' ? styles.speechTextArabic : ''
              }`}
            dir={activeLanguage === 'ar' ? 'rtl' : 'ltr'}
          >
            {activeLanguage === 'ar' ? (
              <>&laquo;{currentLanguageSample.transcript}&raquo;</>
            ) : (
              <>&ldquo;{currentLanguageSample.transcript}&rdquo;</>
            )}
          </p>
        </div>

        {/* Bottom Interactive Controls */}
        <div className={styles.screenFooterControls}>
          <button
            type="button"
            className={`${styles.playAudioBtn} ${isPlaying ? styles.playAudioBtnActive : ''
              }`}
            onClick={togglePlayCurrentVoice}
            disabled={isAudioLoading}
            aria-label={isPlaying ? 'Stop audio' : 'Play voice sample'}
          >
            {isAudioLoading ? (
              <Loader2 size={15} className={styles.spinnerIcon} />
            ) : isPlaying ? (
              <Square size={14} className={styles.btnIconFill} />
            ) : (
              <Play size={14} className={styles.btnIconFill} />
            )}
            <span>{isPlaying ? 'Stop Voice' : 'Listen to Voice Tutor'}</span>
          </button>

          <div className={styles.languagePillsRow} role="tablist" aria-label="Select voice language">
            {availableLanguages.map((lang: LanguageVoiceOption) => (
              <button
                key={lang.id}
                type="button"
                role="tab"
                aria-selected={activeLanguage === lang.id}
                className={`${styles.langBtn} ${activeLanguage === lang.id ? styles.langBtnActive : ''
                  }`}
                onClick={() => selectLanguage(lang.id)}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* 2. Apple-Style Clean Minimalist Feature Cards */}
      <div className={styles.appleGrid}>
        {subFeatures.map((feat: SubFeatureItem, idx: number) => {
          return (
            <motion.div
              key={feat.id}
              className={styles.appleCard}
              initial={LANDING_ANIMATION.initial}
              whileInView={LANDING_ANIMATION.whileInView}
              viewport={LANDING_ANIMATION.viewport}
              transition={getLandingTransition(0.1 + idx * 0.08)}
            >
              {/* Upper Card: Visual Image with soft shades */}
              <div className={styles.cardImageStage}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={feat.imageSrc}
                  alt={feat.name}
                  className={styles.cardFeatureImg}
                  loading="lazy"
                />
                <div className={styles.imageShadeOverlay} />
              </div>

              {/* Bottom Left Content: Eyebrow, Headline & Text */}
              <div className={styles.appleCardContent}>
                <h3 className={styles.appleHeadline}>{feat.name}</h3>
                <p className={styles.appleDescription}>{feat.shortDescription}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
