import { useEffect, useState, useMemo, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { projectDetailsApiService } from '../services/project_details_api.service';
import { useProjectDetailsStore } from '../store/projectDetailsStore';
import { useProjectStore } from '@/core/store/projectStore';
import { fetchUserProjects } from '@/core/services/project.service';
import { getProjectSlug, resolveProjectFromSlug } from '@/core/utils/slug';
import { useAuthStore } from '@/core/store/authStore';

export const useProjectLayoutFetch = () => {
  const params = useParams();
  const router = useRouter();
  const idOrSlug = params?.id as string;
  const user = useAuthStore((state) => state.user);
  const authLoading = useAuthStore((state) => state.loading);
  const project = useProjectDetailsStore((state) => state.project);
  const setProject = useProjectDetailsStore((state) => state.setProject);
  const storeProjects = useProjectStore((state) => state.projects);
  const [loading, setLoading] = useState(true);

  // Active request tracking to eliminate race conditions on rapid navigation
  const activeRequestIdRef = useRef<number>(0);
  const lastLoadedIdRef = useRef<string | null>(null);

  // Find target project name if already in store
  const targetProjectName = useMemo(() => {
    if (!idOrSlug || storeProjects.length === 0) return undefined;
    const match = resolveProjectFromSlug(idOrSlug, storeProjects);
    return match?.name;
  }, [idOrSlug, storeProjects]);

  useEffect(() => {
    if (!idOrSlug || authLoading || !user) return;

    if (lastLoadedIdRef.current === idOrSlug) {
      return;
    }
    lastLoadedIdRef.current = idOrSlug;

    const currentProject = useProjectDetailsStore.getState().project;
    const isCurrentProjectMatch = currentProject && (
      currentProject.id.toLowerCase() === idOrSlug.toLowerCase() ||
      resolveProjectFromSlug(idOrSlug, [currentProject]) !== undefined
    );

    if (isCurrentProjectMatch) {
      setLoading(false);
      // Auto-revalidate project and session times in background once
      const reqId = ++activeRequestIdRef.current;
      projectDetailsApiService
        .fetchProject(currentProject.id)
        .then((freshProject) => {
          if (activeRequestIdRef.current === reqId) {
            setProject(freshProject);
          }
        })
        .catch((err) => {
          console.warn('[useProjectLayoutFetch] Background refresh failed:', err);
        });
      return;
    }

    if (currentProject) {
      setProject(null);
    }
    setLoading(true);

    const reqId = ++activeRequestIdRef.current;
    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        idOrSlug
      );

    const handleNotFoundFallback = async () => {
      const currentProjects = useProjectStore.getState().projects;
      if (currentProjects.length > 0) {
        const fallback = currentProjects[0];
        useProjectStore.getState().setActiveProject(fallback);
        router.replace(`/sessions/${getProjectSlug(fallback)}`);
      } else {
        try {
          const freshList = await fetchUserProjects();
          if (freshList && freshList.length > 0) {
            useProjectStore.getState().setActiveProject(freshList[0]);
            router.replace(`/sessions/${getProjectSlug(freshList[0])}`);
          } else {
            useProjectStore.getState().setActiveProject(null);
            router.push('/');
          }
        } catch {
          useProjectStore.getState().setActiveProject(null);
          router.push('/');
        }
      }
    };

    if (isUuid) {
      projectDetailsApiService
        .fetchProject(idOrSlug)
        .then((projectData) => {
          if (activeRequestIdRef.current === reqId) {
            setProject(projectData);
            setLoading(false);
          }
        })
        .catch((err) => {
          if (activeRequestIdRef.current !== reqId) return;
          const status = err?.status ?? err?.response?.status;
          if (status === 404) {
            console.warn('[useProjectLayoutFetch] Project not found by UUID:', idOrSlug);
            handleNotFoundFallback();
          } else if (status !== 401 && err?.name !== 'AbortError') {
            console.error('Failed to fetch project by UUID:', err);
          }
          setLoading(false);
        });
    } else {
      fetchUserProjects()
        .then((projects) => {
          if (activeRequestIdRef.current !== reqId) return null;
          const matched = resolveProjectFromSlug(idOrSlug, projects);
          if (matched) {
            return projectDetailsApiService.fetchProject(matched.id);
          }
          throw new Error('Project not found for slug');
        })
        .then((fullProject) => {
          if (fullProject && activeRequestIdRef.current === reqId) {
            setProject(fullProject);
            setLoading(false);
          }
        })
        .catch((err) => {
          if (activeRequestIdRef.current !== reqId) return;
          const status = err?.status ?? err?.response?.status;
          if (status === 404 || err?.message === 'Project not found for slug') {
            console.warn('[useProjectLayoutFetch] Project not found for slug:', idOrSlug);
            handleNotFoundFallback();
          } else if (status !== 401 && err?.name !== 'AbortError') {
            console.error('Failed to resolve project slug:', err);
          }
          setLoading(false);
        });
    }
  }, [idOrSlug, user, authLoading, router, setProject]);

  // Re-fetch fresh project data whenever user navigates back (via browser back / bfcache / window focus)
  useEffect(() => {
    const handleRevalidate = () => {
      const activeProject = useProjectDetailsStore.getState().project;
      if (activeProject?.id && user) {
        projectDetailsApiService
          .fetchProject(activeProject.id)
          .then((fresh) => {
            setProject(fresh);
          })
          .catch(() => {});
      }
    };

    window.addEventListener('pageshow', handleRevalidate);
    window.addEventListener('focus', handleRevalidate);

    return () => {
      window.removeEventListener('pageshow', handleRevalidate);
      window.removeEventListener('focus', handleRevalidate);
    };
  }, [user, setProject]);

  return {
    project,
    setProject,
    loading,
    targetProjectName,
    id: idOrSlug,
  };
};
