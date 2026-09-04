import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useProjectStore } from '@/core/store/projectStore';
import { getProjectSlug } from '@/core/utils/slug';
import { useAuthStore } from '@/core/store/authStore';

export const useRootRedirect = () => {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const authLoading = useAuthStore((state) => state.loading);

  const projects = useProjectStore((state) => state.projects);
  const activeProject = useProjectStore((state) => state.activeProject);
  const isLoading = useProjectStore((state) => state.isLoading);
  const hasFetched = useProjectStore((state) => state.hasFetched);
  const fetchProjects = useProjectStore((state) => state.fetchProjects);
  const openCreateProjectModal = useProjectStore((state) => state.openCreateProjectModal);

  // Proactively trigger project fetch if not already done
  useEffect(() => {
    if (user && !hasFetched && !isLoading) {
      fetchProjects().catch(() => {});
    }
  }, [user, hasFetched, isLoading, fetchProjects]);

  // Execute redirection to the active / first project
  useEffect(() => {
    if (authLoading || !user || !hasFetched || isLoading) return;

    if (projects.length > 0) {
      const target = activeProject || projects[0];
      const slug = getProjectSlug(target);
      router.replace(`/sessions/${slug}`);
    }
  }, [user, authLoading, hasFetched, isLoading, projects, activeProject, router]);

  // Unauthenticated fallback: Redirect unauthenticated guests to login
  useEffect(() => {
    if (authLoading || user) return;

    if (typeof window !== 'undefined') {
      const hostname = window.location.hostname;
      const port = window.location.port ? `:${window.location.port}` : '';
      if (hostname.startsWith('workspace.') || hostname.startsWith('admin.')) {
        const mainHost = hostname.replace(/^(workspace|admin)\./, '');
        window.location.href = `${window.location.protocol}//${mainHost}${port}/login`;
        return;
      }
    }
    router.replace('/login');
  }, [authLoading, user, router]);

  const isResolving = authLoading || (Boolean(user) && (!hasFetched || isLoading));

  return {
    isLoading: isResolving,
    hasProjects: projects.length > 0,
    openCreateProjectModal,
  };
};
