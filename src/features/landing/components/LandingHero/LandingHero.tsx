'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  MessageSquare,
  Mic,
  Volume2,
  Hand,
  BookOpen,
  Video,
  PhoneOff,
  Maximize2,
  Play,
} from 'lucide-react';
import learnyLogo from '@/assets/logo/learny_labs_icon.png';
import girlLearningImg from '@/assets/images/girl-teeage-learning.jpeg';
import boyLearningImg from '@/assets/images/boy learning.jpeg';
import { JsonTableRenderer } from '@/features/classroom/components/JsonTableRenderer/JsonTableRenderer';
import { CodeNodeRenderer } from '@/features/classroom/components/CodeNodeRenderer/CodeNodeRenderer';
import { CodeContainerMode } from '@/features/classroom/components/CodeNodeRenderer/types/code-node.types';
import { SimulationRenderer } from '@/features/classroom/components/SimulationRenderer/SimulationRenderer';
import { JsonQuizRenderer } from '@/features/classroom/components/JsonQuizRenderer/JsonQuizRenderer';
import { MermaidRenderer } from '@/features/classroom/components/MermaidRenderer/MermaidRenderer';
import { motion } from 'framer-motion';
import { TypewriterText } from '../TypewriterText/TypewriterText';
import { useShowcaseInteractiveFeatures } from '../../hooks/useShowcaseInteractiveFeatures';
import { LANDING_ANIMATION, getLandingTransition } from '../../constants/animation.constants';
import styles from './LandingHero.module.css';

export const LandingHero: React.FC = () => {
  const {
    activeSlide,
    isTransitioning,
    cursorRef,
    boardWindowRef,
    showcaseTrackRef,
    isCursorHovering,
    handleMouseMove,
    handleMouseEnter,
    handleMouseLeave,
    nextSlide,
  } = useShowcaseInteractiveFeatures();

  return (
    <section className={styles.heroSection}>
      <div className={styles.heroContainer}>
        {/* Hero Top Content Header with Angled Side Image Cards */}
        <div className={styles.heroHeader}>
          {/* Left Angled Image Card */}
          <motion.div
            className={`${styles.heroSideCardOuter} ${styles.heroSideCardOuterLeft}`}
            initial={{ opacity: 0, scale: 0.84, y: 36 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className={`${styles.heroSideCard} ${styles.heroSideCardLeft}`}>
              <div className={styles.imageCardWrapper}>
                <Image
                  src={girlLearningImg}
                  alt="Student exploring interactive concept"
                  fill
                  sizes="(max-width: 1200px) 180px, 230px"
                  className={styles.sideCardImg}
                  priority
                />
              </div>
            </div>
          </motion.div>

          {/* Center Main Editorial Headline & CTA */}
          <motion.div
            className={styles.heroCenterContent}
            initial={LANDING_ANIMATION.initial}
            animate={LANDING_ANIMATION.animate}
            transition={getLandingTransition(0)}
          >
            <div className={styles.titleWrap}>
              <h1 className={styles.heroHeadline}>
                The personal AI tutor that adapts to how you think.
              </h1>
              <p className={styles.heroSubtitle}>
                <TypewriterText
                  text="Experience real-time Socratic voice tutoring, step-by-step mathematical derivations, visual concept maps, and adaptive quizzes."
                  speed={8}
                  delay={40}
                />
              </p>
            </div>

            <motion.div
              className={styles.ctaWrap}
              initial={LANDING_ANIMATION.initial}
              animate={LANDING_ANIMATION.animate}
              transition={getLandingTransition(0.12)}
            >
              <Link href="/login" className={styles.primaryPillBtn}>
                <span>Start learning now</span>
                <ArrowRight size={15} className={styles.btnArrow} />
              </Link>
            </motion.div>
          </motion.div>

          {/* Right Angled Image Card */}
          <motion.div
            className={`${styles.heroSideCardOuter} ${styles.heroSideCardOuterRight}`}
            initial={{ opacity: 0, scale: 0.84, y: 36 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className={`${styles.heroSideCard} ${styles.heroSideCardRight}`}>
              <div className={styles.imageCardWrapper}>
                <Image
                  src={boyLearningImg}
                  alt="Student mastering complex topics"
                  fill
                  sizes="(max-width: 1200px) 180px, 230px"
                  className={styles.sideCardImg}
                  priority
                />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Interactive Scroll Animation Track */}
        <motion.div
          id="showcase"
          data-hide-nav="true"
          ref={showcaseTrackRef}
          className={styles.showcaseTrack}
          initial={LANDING_ANIMATION.initial}
          whileInView={LANDING_ANIMATION.whileInView}
          viewport={LANDING_ANIMATION.viewport}
          transition={getLandingTransition(0.1)}
        >
          {/* Sticky Viewport Stage: Pinned Perfectly (100% Uncropped Guarantee) */}
          <div className={styles.stickyViewport}>
            <div
              className={styles.showcaseInteractiveStage}
              onMouseMove={handleMouseMove}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              onClick={nextSlide}
            >
              {/* Antigravity-Style Smooth Lerp Floating Cursor Pill */}
              {isCursorHovering && (
                <div
                  ref={cursorRef}
                  className={styles.customCursor}
                >
                  <div className={styles.cursorPill}>
                    <Play size={12} className={styles.playIconFilled} />
                    <span>Explore features</span>
                  </div>
                </div>
              )}

              <div
                ref={boardWindowRef}
                className={styles.boardWindow}
                onClick={nextSlide}
              >
                {/* Classroom Minimal Top Bar */}
                <div className={styles.boardTopbar}>
                  <div className={styles.topbarLeft}>
                    <Image src={learnyLogo} alt="Learny Labs" width={24} height={24} className={styles.boardLogo} />
                    <span className={styles.boardBrandName}>Learny Labs</span>
                    <span className={styles.topbarDivider} />
                    <span className={styles.sessionBreadcrumb}>{activeSlide.sessionBreadcrumb}</span>
                  </div>

                  <div className={styles.topbarRight}>
                    <span className={styles.sessionStatusText}>Live Session</span>
                    <span className={styles.topbarDivider} />
                    <span className={styles.timerBadge}>{activeSlide.timer}</span>
                  </div>
                </div>

                {/* Question Subheader Bar */}
                <div className={styles.questionSubheader}>
                  <span className={styles.questionMark}>QUESTION</span>
                  <span className={styles.questionText}>
                    {activeSlide.question}
                  </span>
                </div>

                {/* Real Classroom Dual Canvas Area */}
                <div className={styles.boardCanvas}>
                  {/* Left Card: Dynamic Subject Reference Note */}
                  <div className={`${styles.classroomCard} ${styles.referenceCard} ${isTransitioning ? styles.contentFading : ''}`}>
                    <div className={styles.cardActionHeader}>
                      <span className={styles.cardGrayNote}>REFERENCE NOTE</span>
                      <Maximize2 size={13} className={styles.cardExpandIcon} />
                    </div>

                    <h4 className={styles.cardHeading}>{activeSlide.referenceNote.title}</h4>
                    <p className={styles.cardSubtext}>{activeSlide.referenceNote.subtext}</p>

                    <div className={styles.formulaDerivationBox}>
                      <div className={styles.formulaText}>
                        {activeSlide.referenceNote.formulaExpression}
                      </div>
                      {activeSlide.referenceNote.formulaLabels && activeSlide.referenceNote.formulaLabels.length > 0 && (
                        <div className={styles.formulaLabelRow}>
                          {activeSlide.referenceNote.formulaLabels.map((lbl, i) => (
                            <span key={i} className={styles.formulaLabelChip}>
                              <strong>{lbl.math}</strong> = {lbl.label}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className={styles.bulletList}>
                      {activeSlide.referenceNote.bullets.map((bullet, i) => (
                        <div key={i} className={styles.bulletItem}>{bullet}</div>
                      ))}
                    </div>

                    <p className={styles.cardFooterNote}>{activeSlide.referenceNote.footerNote}</p>
                  </div>

                  {/* Right Card: Active Focus (Interactive Renderer) */}
                  <div className={`${styles.classroomCard} ${styles.activeFocusCard} ${isTransitioning ? styles.contentFading : ''}`}>
                    <div className={styles.cardActionHeader}>
                      <span className={styles.cardGrayNoteActive}>ACTIVE FOCUS</span>
                      <Maximize2 size={13} className={styles.cardExpandIcon} />
                    </div>

                    <h4 className={styles.cardHeading}>{activeSlide.title}</h4>

                    {/* 1. JSON TABLE RENDERER */}
                    {activeSlide.id === 'tables' && (
                      <div className={styles.rendererContainer}>
                        <JsonTableRenderer content={activeSlide.content} />
                      </div>
                    )}

                    {/* 2. CODE NODE RENDERER */}
                    {activeSlide.id === 'code' && (
                      <div className={styles.rendererContainer}>
                        <CodeNodeRenderer content={activeSlide.content} mode={CodeContainerMode.PREVIEW} />
                      </div>
                    )}

                    {/* 3. SIMULATION RENDERER */}
                    {activeSlide.id === 'simulation' && (
                      <div className={styles.rendererContainer}>
                        <SimulationRenderer content={activeSlide.content} mode="compact" />
                      </div>
                    )}

                    {/* 4. JSON QUIZ RENDERER */}
                    {activeSlide.id === 'quizzes' && (
                      <div className={styles.rendererContainer}>
                        <JsonQuizRenderer jsonString={activeSlide.content} />
                      </div>
                    )}

                    {/* 5. MERMAID RENDERER */}
                    {activeSlide.id === 'mermaid' && (
                      <div className={styles.rendererContainer}>
                        <MermaidRenderer content={activeSlide.content} />
                      </div>
                    )}
                  </div>

                  {/* Floating Bottom Voice Control Dock */}
                  <div className={styles.bottomControlDock} onClick={(e) => e.stopPropagation()}>
                    <button type="button" className={styles.dockBtn} title="Microphone"><Mic size={15} /></button>
                    <button type="button" className={styles.dockBtn} title="Speaker"><Volume2 size={15} /></button>
                    <button type="button" className={styles.dockBtn} title="Raise Hand"><Hand size={15} /></button>
                    <button type="button" className={styles.dockBtn} title="Transcripts"><MessageSquare size={15} /></button>
                    <button type="button" className={styles.dockBtn} title="Study Materials"><BookOpen size={15} /></button>
                    <button type="button" className={styles.dockBtn} title="Video"><Video size={15} /></button>
                    <button type="button" className={styles.dockEndBtn} title="End Session">
                      <PhoneOff size={13} />
                      <span>End Call</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
