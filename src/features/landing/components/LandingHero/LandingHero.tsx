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
  Send,
  Trash2,
  Maximize2,
  Sparkles,
  Play,
  Folder,
  ArrowRightToLine,
  Network,
  Search,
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
import { useShowcaseInteractiveFeatures } from '../../hooks/useShowcaseInteractiveFeatures';
import styles from './LandingHero.module.css';

export const LandingHero: React.FC = () => {
  const {
    activeSlide,
    activeSlideIndex,
    totalSlides,
    isTransitioning,
    scrollFactor,
    showcaseTrackRef,
    cursorPos,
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
          <div className={`${styles.heroSideCard} ${styles.heroSideCardLeft}`}>
            <div className={styles.imageCardWrapper}>
              <Image
                src={girlLearningImg}
                alt="Student learning with AI"
                fill
                sizes="(max-width: 1200px) 180px, 230px"
                className={styles.sideCardImg}
                priority
              />
            </div>
          </div>

          {/* Center Main Editorial Headline & CTA */}
          <div className={styles.heroCenterContent}>
            <div className={styles.titleWrap}>
              <h1 className={styles.heroHeadline}>
                The AI classroom that adapts to how you think.
              </h1>
              <p className={styles.heroSubtitle}>
                Interactive blackboard derivations, step-by-step Socratic hints, and practice quizzes in real time.
              </p>
            </div>

            <div className={styles.ctaWrap}>
              <Link href="/login" className={styles.primaryPillBtn}>
                <span>Start learning now</span>
                <ArrowRight size={15} className={styles.btnArrow} />
              </Link>
            </div>
          </div>

          {/* Right Angled Image Card */}
          <div className={`${styles.heroSideCard} ${styles.heroSideCardRight}`}>
            <div className={styles.imageCardWrapper}>
              <Image
                src={boyLearningImg}
                alt="Student exploring concepts"
                fill
                sizes="(max-width: 1200px) 180px, 230px"
                className={styles.sideCardImg}
                priority
              />
            </div>
          </div>
        </div>

        {/* Interactive Scroll Animation Track */}
        <div
          id="showcase"
          ref={showcaseTrackRef}
          className={styles.showcaseTrack}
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
                  className={styles.customCursor}
                  style={{
                    transform: `translate3d(${cursorPos.x}px, ${cursorPos.y}px, 0)`,
                  }}
                >
                  <div className={styles.cursorPill}>
                    <Play size={12} fill="#000000" color="#000000" className={styles.playIconFilled} />
                    <span>Explore features</span>
                  </div>
                </div>
              )}

              <div
                className={styles.boardWindow}
                style={{
                  transform: `scale(${0.55 + scrollFactor * 0.45})`,
                  borderRadius: `${Math.max(16, 28 - scrollFactor * 12)}px`,
                }}
              >
                {/* Classroom Topbar */}
                <div className={styles.boardTopbar}>
                  <div className={styles.topbarLeft}>
                    <Image src={learnyLogo} alt="Learny Labs" width={22} height={22} className={styles.boardLogo} />
                    <span className={styles.boardBrandName}>Learny Labs</span>
                    <span className={styles.sessionBreadcrumb}>{activeSlide.sessionBreadcrumb}</span>
                  </div>

                  <div className={styles.topbarRight}>
                    <span className={styles.latencyBadge}>
                      <span className={styles.latencyDot} />
                      3ms
                    </span>
                    <span className={styles.timerBadge}>REMAINING: {activeSlide.timer}</span>
                  </div>
                </div>

                {/* Classroom Main Side-by-Side Canvas Area */}
                <div className={styles.boardCanvas}>
                  {/* Left Side: Real Frontend Classroom Renderers */}
                  <div className={`${styles.blackboardCard} ${isTransitioning ? styles.contentFading : ''}`}>
                    <div className={styles.cardHeaderAction}>
                      <Maximize2 size={14} className={styles.expandIcon} />
                    </div>

                    <h3 className={styles.cardMainHeading}>{activeSlide.title}</h3>

                    {/* 1. ACTUAL JSON TABLE RENDERER */}
                    {activeSlide.id === 'tables' && (
                      <div className={styles.classroomRendererWrap}>
                        <JsonTableRenderer content={activeSlide.content} />
                      </div>
                    )}

                    {/* 2. ACTUAL CODE NODE RENDERER */}
                    {activeSlide.id === 'code' && (
                      <div className={styles.classroomRendererWrap}>
                        <CodeNodeRenderer content={activeSlide.content} mode={CodeContainerMode.PREVIEW} />
                      </div>
                    )}

                    {/* 3. ACTUAL SIMULATION RENDERER */}
                    {activeSlide.id === 'simulation' && (
                      <div className={styles.classroomRendererWrap}>
                        <SimulationRenderer content={activeSlide.content} mode="compact" />
                      </div>
                    )}

                    {/* 4. ACTUAL JSON QUIZ RENDERER */}
                    {activeSlide.id === 'quizzes' && (
                      <div className={styles.classroomRendererWrap}>
                        <JsonQuizRenderer jsonString={activeSlide.content} />
                      </div>
                    )}

                    {/* 5. ACTUAL MERMAID RENDERER */}
                    {activeSlide.id === 'mermaid' && (
                      <div className={styles.classroomRendererWrap}>
                        <MermaidRenderer content={activeSlide.content} />
                      </div>
                    )}
                  </div>

                  {/* Right Side: Live Transcripts Chat Panel */}
                  <div className={`${styles.transcriptsPanel} ${isTransitioning ? styles.contentFading : ''}`}>
                    <div className={styles.transcriptsHeader}>
                      <div className={styles.transcriptsTitleWrap}>
                        <MessageSquare size={14} />
                        <span>Live Transcripts</span>
                      </div>
                      <button type="button" className={styles.clearBtn} onClick={(e) => e.stopPropagation()}>
                        <Trash2 size={11} />
                        <span>Clear All</span>
                      </button>
                    </div>

                    <div className={styles.chatMessageArea}>
                      <div className={styles.aiTutorMsgRow}>
                        <div className={styles.tutorAvatarMini}>
                          <Sparkles size={11} />
                        </div>
                        <div className={styles.msgBubbleWrap}>
                          <div className={styles.msgSenderMeta}>AI Tutor • 11:36 AM</div>
                          <div className={styles.msgBubble}>
                            {activeSlide.tutorSpeech}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className={styles.chatInputWrap} onClick={(e) => e.stopPropagation()}>
                      <input
                        type="text"
                        readOnly
                        value="Type a message or speak..."
                        className={styles.fakeInput}
                      />
                      <button type="button" className={styles.fakeSendBtn} aria-label="Send message">
                        <Send size={12} />
                      </button>
                    </div>
                  </div>

                  {/* Floating Bottom Voice Control Dock */}
                  <div className={styles.bottomDockContainer} onClick={(e) => e.stopPropagation()}>
                    <div className={styles.dockBar}>
                      <button type="button" className={styles.dockMicBtn} title="Microphone Active">
                        <Mic size={16} />
                      </button>
                      <button type="button" className={styles.dockBtn} title="Volume">
                        <Volume2 size={16} />
                      </button>
                      <button type="button" className={styles.dockBtn} title="Raise Hand">
                        <Hand size={16} />
                      </button>
                      <button type="button" className={styles.dockBtnActive} title="Live Transcripts">
                        <MessageSquare size={16} />
                      </button>
                      <button type="button" className={styles.dockBtn} title="Study Materials">
                        <BookOpen size={16} />
                      </button>
                      <button type="button" className={styles.dockBtn} title="Camera">
                        <Video size={16} />
                      </button>
                      <button type="button" className={styles.dockEndCallBtn} title="End Session">
                        <PhoneOff size={14} />
                        <span>End Call</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
