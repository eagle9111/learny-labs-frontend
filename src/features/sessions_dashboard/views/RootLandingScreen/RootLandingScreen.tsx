'use client';

import React from 'react';
import {
  BrainCircuit,
  ListChecks,
  Plus,
  ArrowRight,
  Presentation,
} from 'lucide-react';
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
        {/* Subtle ambient background glow accents */}
        <div className={styles.ambientGlowPrimary} />
        <div className={styles.ambientGlowSecondary} />

        <div className={styles.onboardingWrapper}>
          {/* Hero Headline */}
          <h1 className={styles.mainTitle}>
            Learny Labs Workspace
          </h1>
          <p className={styles.mainSubtitle}>
            Your intelligent 1-on-1 study companion. Create a project to start interactive tutoring sessions, live blackboard proofs, and diagnostic quizzes.
          </p>

          {/* Primary CTA */}
          <div className={styles.ctaGroup}>
            <button
              type="button"
              className={styles.primaryCreateBtn}
              onClick={openCreateProjectModal}
            >
              <Plus size={18} />
              <span>Create New Project</span>
              <ArrowRight size={16} className={styles.btnArrow} />
            </button>
          </div>

          {/* Clean Professional Feature Cards Grid */}
          <div className={styles.featuresGrid}>
            <div className={styles.featureCard} onClick={openCreateProjectModal} role="button" tabIndex={0}>
              <div className={styles.featureIconWrap}>
                <BrainCircuit size={20} />
              </div>
              <h3 className={styles.featureTitle}>Interactive AI Tutoring</h3>
              <p className={styles.featureDescription}>
                Real-time voice and text sessions with adaptive mathematical proofs, explanations, and personalized pacing.
              </p>
            </div>

            <div className={styles.featureCard} onClick={openCreateProjectModal} role="button" tabIndex={0}>
              <div className={styles.featureIconWrap}>
                <Presentation size={20} />
              </div>
              <h3 className={styles.featureTitle}>Live Smart Blackboard</h3>
              <p className={styles.featureDescription}>
                Visual learning canvas featuring auto-rendered diagrams, mathematical equations, and exportable lecture notes.
              </p>
            </div>

            <div className={styles.featureCard} onClick={openCreateProjectModal} role="button" tabIndex={0}>
              <div className={styles.featureIconWrap}>
                <ListChecks size={20} />
              </div>
              <h3 className={styles.featureTitle}>Diagnostic MCQ Quizzes</h3>
              <p className={styles.featureDescription}>
                Automated 10 to 200 question assessments strictly grounded in your study materials and session logs.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
