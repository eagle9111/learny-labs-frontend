import { useState, useEffect, useCallback } from 'react';
import { Project } from '@/core/interfaces/session.interface';
import { fetchUserProjects, updateProject, deleteProjectAPI } from '@/core/services/project.service';
import { useAuthStore } from '@/core/store/authStore';
import { showAlert } from '@/core/shared/alert';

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
        const status = err?.status ?? err?.response?.status;
        if (status !== 401 && err?.name !== 'AbortError') {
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
      renameProject: async (projectId: string, newName: string) => {
        try {
          await updateProject(projectId, { name: newName });
          setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, name: newName } : p)));
          showAlert.success('Project renamed successfully');
        } catch (err) {
          showAlert.error('Failed to rename project');
        }
      },
      deleteProject: async (projectId: string) => {
        try {
          await deleteProjectAPI(projectId);
          setProjects((prev) => prev.filter((p) => p.id !== projectId));
          showAlert.success('Project deleted successfully');
        } catch (err) {
          showAlert.error('Failed to delete project');
        }
      },
    },
  };
};
