'use client';

import React from 'react';
import { Plus, Sparkles, GraduationCap, BrainCircuit, ListChecks, ArrowRight } from 'lucide-react';
import { useRootRedirect } from '../../hooks/useRootRedirect';
import { ProjectTransitionLoader } from '@/core/shared/components/ProjectTransitionLoader/ProjectTransitionLoader';
import { Navbar } from '@/core/shared/components/Navbar/Navbar';
import styles from './RootLandingScreen.module.css';

export const RootLandingScreen: React.FC = () => {
  const { isLoading, hasProjects, openCreateProjectModal } = useRootRedirect();

  if (isLoading || hasProjects) {
    return <ProjectTransitionLoader message="Opening your workspace..." />;
  }

  return (
    <div className={styles.screenWrapper}>
      {/* Topbar / Navigation Header */}
      <Navbar hideMenuOnDesktop={true} showProjectSelector={true} />

      <div className={styles.container}>
        {/* Ambient background glow accents */}
        <div className={styles.ambientGlowPrimary} />
        <div className={styles.ambientGlowSecondary} />

        <div className={styles.onboardingWrapper}>
          {/* Top Welcome Badge */}
          <div className={styles.welcomeBadge}>
            <Sparkles size={14} className={styles.badgeSparkle} />
            <span>Welcome to Learny Labs</span>
          </div>

          {/* Hero Headline */}
          <h1 className={styles.mainTitle}>
            Your Personal AI Tutoring & Study Workspace
          </h1>
          <p className={styles.mainSubtitle}>
            Learny Labs empowers your academic success with multimodal voice-guided tutoring, 
            real-time blackboard visualizations, and AI-grounded MCQ assessments.
          </p>

          {/* Primary CTA */}
          <div className={styles.ctaGroup}>
            <button
              type="button"
              className={styles.primaryCreateBtn}
              onClick={openCreateProjectModal}
            >
              <Plus size={18} />
              <span>Create Your First Project</span>
              <ArrowRight size={16} className={styles.btnArrow} />
            </button>
          </div>

          {/* Feature Highlights Grid */}
          <div className={styles.featuresGrid}>
            <div className={styles.featureCard} onClick={openCreateProjectModal} role="button" tabIndex={0}>
              <div className={styles.featureIconWrap}>
                <BrainCircuit size={22} />
              </div>
              <h3 className={styles.featureTitle}>Interactive AI Tutoring</h3>
              <p className={styles.featureDescription}>
                Engage in voice and text-guided sessions with dynamic blackboard notes, step-by-step proofs, and personalized pacing.
              </p>
            </div>

            <div className={styles.featureCard} onClick={openCreateProjectModal} role="button" tabIndex={0}>
              <div className={styles.featureIconWrap}>
                <ListChecks size={22} />
              </div>
              <h3 className={styles.featureTitle}>Formative MCQ Quizzes</h3>
              <p className={styles.featureDescription}>
                Generate interactive 10–200 question practice assessments strictly grounded in your study materials and session notes.
              </p>
            </div>

            <div className={styles.featureCard} onClick={openCreateProjectModal} role="button" tabIndex={0}>
              <div className={styles.featureIconWrap}>
                <GraduationCap size={22} />
              </div>
              <h3 className={styles.featureTitle}>Visuals & Diagrams</h3>
              <p className={styles.featureDescription}>
                Explore complex concepts with auto-rendered Mermaid diagrams, scientific charts, and structured lesson takeaways.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
