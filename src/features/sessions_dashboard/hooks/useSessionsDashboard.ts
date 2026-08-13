import { useState, useEffect, useCallback, useMemo } from 'react';
import { Project } from '@/core/interfaces/session.interface';
import { fetchUserProjects, updateProject, deleteProjectAPI } from '@/core/services/project.service';
import { useAuthStore } from '@/core/store/authStore';
import { showAlert } from '@/core/shared/alert';

export type ViewMode = 'grid' | 'list';

export const useSessionsDashboard = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [isScrolled, setIsScrolled] = useState(false);

  const user = useAuthStore((state) => state.user);

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const scrollTop = e.currentTarget.scrollTop;
    setIsScrolled(scrollTop > 15);
  }, []);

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

  // Dynamically extract unique subject categories present in the user's projects (limit 5)
  const dynamicSubjectTabs = useMemo(() => {
    const subjectsSet = new Set<string>();
    projects.forEach((p) => {
      if (p.subject && p.subject.trim()) {
        subjectsSet.add(p.subject.trim());
      }
    });
    return Array.from(subjectsSet).slice(0, 5);
  }, [projects]);

  const tabCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: projects.length,
      recent: Math.min(projects.length, 5),
    };
    projects.forEach((p) => {
      if (p.subject && p.subject.trim()) {
        const subj = p.subject.trim();
        counts[subj] = (counts[subj] || 0) + 1;
      }
    });
    return counts;
  }, [projects]);

  const filteredProjects = useMemo(() => {
    let result = [...projects];

    if (activeTab === 'recent') {
      result = result
        .sort((a, b) => {
          const dateA = new Date(a.updated_at || a.created_at || 0).getTime();
          const dateB = new Date(b.updated_at || b.created_at || 0).getTime();
          return dateB - dateA;
        })
        .slice(0, 5);
    } else if (activeTab !== 'all') {
      result = result.filter(
        (p) => p.subject && p.subject.trim().toLowerCase() === activeTab.toLowerCase()
      );
    }

    // Filter by search query if typed
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.subject && p.subject.toLowerCase().includes(q))
      );
    }

    return result;
  }, [projects, activeTab, searchQuery]);

  const stats = useMemo(() => {
    const totalProjects = projects.length;
    const totalSessions = projects.reduce((acc, p) => acc + (p.sessions?.length || 0), 0);
    return { totalProjects, totalSessions };
  }, [projects]);

  return {
    state: {
      projects,
      filteredProjects,
      isLoading,
      activeTab,
      searchQuery,
      viewMode,
      stats,
      dynamicSubjectTabs,
      tabCounts,
      isScrolled,
      user,
    },
    actions: {
      loadProjects,
      handleScroll,
      setActiveTab,
      setSearchQuery,
      setViewMode,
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
