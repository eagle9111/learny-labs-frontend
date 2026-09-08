'use client';

import React from 'react';
import { useProjectLayoutFetch } from '@/features/project_details/hooks/useProjectLayoutFetch';
import { ProjectDetailsLayoutView } from '@/features/project_details/views/ProjectDetailsLayoutView/ProjectDetailsLayoutView';

export default function SessionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  useProjectLayoutFetch();

  return (
    <ProjectDetailsLayoutView>{children}</ProjectDetailsLayoutView>
  );
}
