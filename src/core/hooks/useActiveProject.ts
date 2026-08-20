'use client';

import { useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useProjectStore } from '@/core/store/projectStore';
import { useAuthStore } from '@/core/store/authStore';
import { Project } from '@/core/interfaces/session.interface';
import { getProjectSlug, resolveProjectFromSlug } from '@/core/utils/slug';

export const useActiveProject = () => {
  const params = useParams();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  
  const projects = useProjectStore((state) => state.projects);
  const activeProject = useProjectStore((state) => state.activeProject);
  const isLoading = useProjectStore((state) => state.isLoading);
  const hasFetched = useProjectStore((state) => state.hasFetched);
  const isCreateProjectModalOpen = useProjectStore((state) => state.isCreateProjectModalOpen);
  
  const setActiveProject = useProjectStore((state) => state.setActiveProject);
  const fetchProjects = useProjectStore((state) => state.fetchProjects);
  const openCreateProjectModal = useProjectStore((state) => state.openCreateProjectModal);
  const closeCreateProjectModal = useProjectStore((state) => state.closeCreateProjectModal);

  // Fetch projects once on initial auth
  useEffect(() => {
    if (user && !hasFetched && !isLoading) {
      fetchProjects().catch(() => {});
    }
  }, [user, hasFetched, isLoading, fetchProjects]);

  // Sync active project with current URL slug / id
  const routeIdOrSlug = params?.id as string | undefined;

  useEffect(() => {
    if (!routeIdOrSlug || projects.length === 0) return;

    const matched = resolveProjectFromSlug(routeIdOrSlug, projects);
    if (matched && (!activeProject || activeProject.id !== matched.id)) {
      setActiveProject(matched);
    }
  }, [routeIdOrSlug, projects, activeProject, setActiveProject]);

  const selectProject = useCallback((project: Project) => {
    setActiveProject(project);
    const slug = getProjectSlug(project);
    router.push(`/sessions/${slug}`);
  }, [router, setActiveProject]);

  return {
    projects,
    activeProject,
    isLoading,
    isCreateProjectModalOpen,
    selectProject,
    fetchProjects,
    openCreateProjectModal,
    closeCreateProjectModal,
  };
};
