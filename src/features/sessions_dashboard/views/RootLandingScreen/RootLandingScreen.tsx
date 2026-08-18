'use client';

import React from 'react';
import { Plus, FolderKanban } from 'lucide-react';
import { useRootRedirect } from '../../hooks/useRootRedirect';
import { ProjectTransitionLoader } from '@/core/shared/components/ProjectTransitionLoader/ProjectTransitionLoader';
import styles from './RootLandingScreen.module.css';

export const RootLandingScreen: React.FC = () => {
  const { isLoading, hasProjects, openCreateProjectModal } = useRootRedirect();

  if (isLoading || hasProjects) {
    return <ProjectTransitionLoader message="Opening your workspace..." />;
  }

  return (
    <div className={styles.container}>
      <div className={styles.onboardingCard}>
        <div className={styles.iconWrapper}>
          <FolderKanban size={26} />
        </div>
        <h1 className={styles.title}>Welcome to Learny Labs</h1>
        <p className={styles.subtitle}>
          Create your first learning project to start interactive AI tutoring,
          diagram generation, and study sessions.
        </p>
        <button
          type="button"
          className={styles.createBtn}
          onClick={openCreateProjectModal}
        >
          <Plus size={16} />
          <span>Create First Project</span>
        </button>
      </div>
    </div>
  );
};
