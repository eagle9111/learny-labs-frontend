'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';
import { useProjectLayoutFetch } from '@/features/project_details/hooks/useProjectLayoutFetch';
import { ProjectDetailsProvider } from '@/features/project_details/context/ProjectDetailsContext';
import { ProjectDetailsLayoutView } from '@/features/project_details/views/ProjectDetailsLayoutView/ProjectDetailsLayoutView';
import styles from '@/features/project_details/views/ProjectViews.module.css';

export default function SessionOptionsLayout({ children }: { children: React.ReactNode }) {
  const { project, setProject, loading } = useProjectLayoutFetch();

  if (loading) {
    return (
      <div className={styles.layoutLoadingContainer}>
        <Loader2 className="animate-spin" size={32} color="var(--color-brand-primary)" />
      </div>
    );
  }

  if (!project) return null;

  return (
    <ProjectDetailsProvider project={project} setProject={setProject}>
      <ProjectDetailsLayoutView>
        {children}
      </ProjectDetailsLayoutView>
    </ProjectDetailsProvider>
  );
}
