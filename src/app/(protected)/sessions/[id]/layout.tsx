'use client';

import React from 'react';
import { useProjectLayoutFetch } from '@/features/project_details/hooks/useProjectLayoutFetch';
import { ProjectDetailsLayoutView } from '@/features/project_details/views/ProjectDetailsLayoutView/ProjectDetailsLayoutView';
import { ProjectTransitionLoader } from '@/core/shared/components/ProjectTransitionLoader/ProjectTransitionLoader';

export default function SessionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { project, loading, targetProjectName } = useProjectLayoutFetch();

  if (loading) {
    return <ProjectTransitionLoader projectName={targetProjectName} />;
  }

  if (!project) return null;

  return (
    <ProjectDetailsLayoutView>{children}</ProjectDetailsLayoutView>
  );
}
