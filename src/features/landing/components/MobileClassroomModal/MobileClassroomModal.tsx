'use client';

import React, { useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { X, Mic, Volume2, ArrowRight } from 'lucide-react';
import learnyLogo from '@/assets/logo/learny_labs_icon.png';
import styles from './MobileClassroomModal.module.css';

interface MobileClassroomModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileClassroomModal: React.FC<MobileClassroomModalProps> = ({
  isOpen,
  onClose,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className={styles.overlay}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="mobile-classroom-title"
    >
      <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.modalHeader}>
          <div className={styles.headerLeft}>
            <Image
              src={learnyLogo}
              alt="Learny Labs"
              width={24}
              height={24}
              className={styles.logoIcon}
            />
            <div className={styles.titleGroup}>
              <h3 id="mobile-classroom-title" className={styles.modalTitle}>
                Live Classroom Demo
              </h3>
              <span className={styles.modalSubtitle}>
                Physics &amp; Astronomy &bull; 58:20
              </span>
            </div>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close classroom demo"
          >
            <X size={16} />
          </button>
        </div>

        {/* Question Banner */}
        <div className={styles.questionBanner}>
          <span className={styles.questionTag}>ACTIVE QUESTION</span>
          <p className={styles.questionText}>
            Quick check : why does Jupiter take almost 12 Earth years to complete a single orbit around the Sun ?
          </p>
        </div>

        {/* Modal Body */}
        <div className={styles.modalBody}>
          {/* Socratic Speech Bubble */}
          <div className={styles.socraticBubble}>
            <div className={styles.speechTopRow}>
              <span className={styles.tutorTag}>AI Socratic Tutor</span>
              <div className={styles.liveWave}>
                <span className={styles.waveBar} />
                <span className={styles.waveBar} />
                <span className={styles.waveBar} />
                <span className={styles.waveBar} />
              </div>
            </div>
            <p className={styles.speechText}>
              &ldquo;Kepler&apos;s Third Law relates orbital period to distance: T² = a³. Because Jupiter is 5.2 AU away, 5.2³ &asymp; 140.6, and &radic;140.6 &asymp; 11.9 Earth years.&rdquo;
            </p>
          </div>

          {/* Formula & Derivation Card */}
          <div className={styles.formulaCard}>
            <span className={styles.formulaTitle}>Kepler&apos;s Third Law</span>
            <div className={styles.formulaMath}>T² = a³ &nbsp;(Period² = Distance³)</div>
            <div className={styles.derivationBullets}>
              <div className={styles.derivationItem}>
                &bull; Earth (1.0 AU): 1.0² = 1.0³ &rarr; Exactly 1.0 Earth year
              </div>
              <div className={styles.derivationItem}>
                &bull; Mars (1.52 AU): 1.88² &asymp; 1.52³ &rarr; 1.88 Earth years
              </div>
              <div className={styles.derivationItem}>
                &bull; Jupiter (5.20 AU): 11.86² &asymp; 5.20³ &rarr; 11.9 Earth years
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className={styles.modalFooter}>
          <div className={styles.footerActions}>
            <button type="button" className={styles.controlBtn} aria-label="Microphone">
              <Mic size={15} />
            </button>
            <button type="button" className={styles.controlBtn} aria-label="Volume">
              <Volume2 size={15} />
            </button>
          </div>
          <Link href="/login" className={styles.joinSessionBtn}>
            <span>Start Free Session</span>
            <ArrowRight size={14} className={styles.btnArrow} />
          </Link>
        </div>
      </div>
    </div>
  );
};
