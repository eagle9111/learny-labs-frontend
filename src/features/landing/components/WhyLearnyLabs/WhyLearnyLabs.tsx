'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Volume2,
  Play,
  Square,
  Loader2,
  Mic,
  Brain,
  Download,
  Sparkles,
} from 'lucide-react';
import {
  useWhyLearnyLabs,
  LanguageVoiceOption,
  SubFeatureItem,
} from '../../hooks/useWhyLearnyLabs';
import styles from './WhyLearnyLabs.module.css';

const getAppleFeatureIcon = (icon: SubFeatureItem['icon']) => {
  switch (icon) {
    case 'mic':
      return <Mic size={22} className={styles.appleIcon} strokeWidth={1.8} />;
    case 'brain':
      return <Brain size={22} className={styles.appleIcon} strokeWidth={1.8} />;
    case 'download':
      return <Download size={22} className={styles.appleIcon} strokeWidth={1.8} />;
    case 'sparkles':
      return <Sparkles size={22} className={styles.appleIcon} strokeWidth={1.8} />;
    default:
      return <Sparkles size={22} className={styles.appleIcon} strokeWidth={1.8} />;
  }
};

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
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        <h2 className={styles.title}>The tutor built around how your mind works.</h2>
        <p className={styles.subtitle}>
          Multimodal intelligence designed to adapt to your personality, pace, and language.
        </p>
      </motion.div>

      {/* 1. Large High-End Voice Showcase Stage */}
      <motion.div
        className={styles.mainShowcaseScreen}
        initial={{ opacity: 0, y: 25 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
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
          className={`${styles.audioWaveContainer} ${
            isPlaying ? styles.audioWavePlaying : styles.audioWaveStatic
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
            className={`${styles.speechText} ${
              activeLanguage === 'ar' ? styles.speechTextArabic : ''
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
            className={`${styles.playAudioBtn} ${
              isPlaying ? styles.playAudioBtnActive : ''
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
            <span>{isPlaying ? 'Stop Voice' : 'Listen to AI Tutor'}</span>
          </button>

          <div className={styles.languagePillsRow} role="tablist" aria-label="Select voice language">
            {availableLanguages.map((lang: LanguageVoiceOption) => (
              <button
                key={lang.id}
                type="button"
                role="tab"
                aria-selected={activeLanguage === lang.id}
                className={`${styles.langBtn} ${
                  activeLanguage === lang.id ? styles.langBtnActive : ''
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
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-20px' }}
              transition={{ delay: idx * 0.06, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className={styles.appleCardTop}>
                <div className={styles.appleIconTile}>
                  {getAppleFeatureIcon(feat.icon)}
                </div>
                <span className={styles.appleEyebrow}>{feat.eyebrow}</span>
              </div>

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
