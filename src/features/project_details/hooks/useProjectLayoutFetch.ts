import { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { projectDetailsApiService } from '../services/project_details_api.service';
import { useProjectDetailsStore } from '../store/projectDetailsStore';
import { useProjectStore } from '@/core/store/projectStore';
import { fetchUserProjects } from '@/core/services/project.service';
import { resolveProjectFromSlug } from '@/core/utils/slug';
import { useAuthStore } from '@/core/store/authStore';

export const useProjectLayoutFetch = () => {
  const params = useParams();
  const router = useRouter();
  const idOrSlug = params?.id as string;
  const user = useAuthStore((state) => state.user);
  const authLoading = useAuthStore((state) => state.loading);
  const project = useProjectDetailsStore((state) => state.project);
  const setProject = useProjectDetailsStore((state) => state.setProject);
  const fetchOptions = useProjectDetailsStore((state) => state.fetchOptions);
  const fetchDocuments = useProjectDetailsStore((state) => state.fetchDocuments);
  const storeProjects = useProjectStore((state) => state.projects);
  const [loading, setLoading] = useState(true);

  // Find target project name if already in store
  const targetProjectName = useMemo(() => {
    if (!idOrSlug || storeProjects.length === 0) return undefined;
    const match = resolveProjectFromSlug(idOrSlug, storeProjects);
    return match?.name;
  }, [idOrSlug, storeProjects]);

  useEffect(() => {
    if (!idOrSlug || authLoading || !user) return;

    // Check if the current project in store already matches idOrSlug
    const isCurrentProjectMatch = project && (
      project.id.toLowerCase() === idOrSlug.toLowerCase() ||
      resolveProjectFromSlug(idOrSlug, [project]) !== undefined
    );

    if (isCurrentProjectMatch) {
      fetchDocuments(project.id);
      setLoading(false);
      return;
    }

    if (project) {
      setProject(null);
    }
    setLoading(true);
    fetchOptions();

    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        idOrSlug
      );

    if (isUuid) {
      projectDetailsApiService
        .fetchProject(idOrSlug)
        .then((projectData) => {
          setProject(projectData);
          fetchDocuments(projectData.id);
          setLoading(false);
        })
        .catch((err) => {
          const status = err?.status ?? err?.response?.status;
          if (status !== 401 && err?.name !== 'AbortError') {
            console.error('Failed to fetch project by UUID:', err);
          }
          if (status === 404) {
            router.push('/');
          }
        });
    } else {
      fetchUserProjects()
        .then((projects) => {
          const matched = resolveProjectFromSlug(idOrSlug, projects);
          if (matched) {
            return projectDetailsApiService.fetchProject(matched.id);
          }
          throw new Error('Project not found for slug');
        })
        .then((fullProject) => {
          setProject(fullProject);
          fetchDocuments(fullProject.id);
          setLoading(false);
        })
        .catch((err) => {
          const status = err?.status ?? err?.response?.status;
          if (status !== 401 && err?.name !== 'AbortError') {
            console.error('Failed to resolve project slug:', err);
          }
          if (status === 404 || err?.message === 'Project not found for slug') {
            router.push('/');
          }
        });
    }
  }, [idOrSlug, user, authLoading, router, setProject, fetchOptions, fetchDocuments, project]);

  return {
    project,
    setProject,
    loading,
    targetProjectName,
    id: idOrSlug,
  };
};
