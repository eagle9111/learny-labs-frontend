import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useActiveProject } from '@/core/hooks/useActiveProject';
import { getProjectSlug } from '@/core/utils/slug';
import { useAuthStore } from '@/core/store/authStore';

export const useRootRedirect = () => {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const authLoading = useAuthStore((state) => state.loading);
  const { projects, activeProject, isLoading, openCreateProjectModal } =
    useActiveProject();

  useEffect(() => {
    if (authLoading || !user || isLoading) return;

    if (projects.length > 0) {
      const target = activeProject || projects[0];
      const slug = getProjectSlug(target);
      router.replace(`/sessions/${slug}`);
    }
  }, [user, authLoading, isLoading, projects, activeProject, router]);

  return {
    isLoading: authLoading || isLoading,
    hasProjects: projects.length > 0,
    openCreateProjectModal,
  };
};
