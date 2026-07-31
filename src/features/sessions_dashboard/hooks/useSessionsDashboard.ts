import { useState, useEffect, useCallback } from 'react';
import { Project } from '@/core/interfaces/session.interface';
import { fetchUserProjects } from '@/core/services/project.service';
import { useAuthStore } from '@/core/store/authStore';

export const useSessionsDashboard = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const user = useAuthStore((state) => state.user);

  const loadProjects = useCallback(() => {
    if (!user) return;
    setIsLoading(true);
    fetchUserProjects()
      .then((data) => setProjects(data))
      .catch((err) => {
        if (err?.response?.status !== 401) {
          console.error("Failed to load projects:", err);
        }
      })
      .finally(() => setIsLoading(false));
  }, [user]);

  useEffect(() => {
    if (user) {
      loadProjects();
    }
  }, [loadProjects, user]);

  return {
    state: {
      projects,
      isLoading,
    },
    actions: {
      loadProjects,
    },
  };
};
