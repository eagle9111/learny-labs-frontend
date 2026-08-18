import { create } from 'zustand';
import { Project } from '@/core/interfaces/session.interface';
import { fetchUserProjects } from '@/core/services/project.service';

interface ProjectState {
  projects: Project[];
  activeProject: Project | null;
  isLoading: boolean;
  isCreateProjectModalOpen: boolean;
  isMobileNavOpen: boolean;
  
  setProjects: (projects: Project[]) => void;
  setActiveProject: (project: Project | null) => void;
  setIsLoading: (loading: boolean) => void;
  openCreateProjectModal: () => void;
  closeCreateProjectModal: () => void;
  openMobileNav: () => void;
  closeMobileNav: () => void;
  toggleMobileNav: () => void;
  fetchProjects: () => Promise<Project[]>;
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  activeProject: null,
  isLoading: false,
  isCreateProjectModalOpen: false,
  isMobileNavOpen: false,

  setProjects: (projects: Project[]) => set({ projects }),
  setActiveProject: (activeProject: Project | null) => set({ activeProject }),
  setIsLoading: (isLoading: boolean) => set({ isLoading }),
  openCreateProjectModal: () => set({ isCreateProjectModalOpen: true, isMobileNavOpen: false }),
  closeCreateProjectModal: () => set({ isCreateProjectModalOpen: false }),
  openMobileNav: () => set({ isMobileNavOpen: true }),
  closeMobileNav: () => set({ isMobileNavOpen: false }),
  toggleMobileNav: () => set((state) => ({ isMobileNavOpen: !state.isMobileNavOpen })),

  fetchProjects: async (): Promise<Project[]> => {
    set({ isLoading: true });
    try {
      const data = await fetchUserProjects();
      const projectsList = Array.isArray(data) ? data : [];
      set({ projects: projectsList, isLoading: false });

      // If activeProject is null or not in list, auto-select first project
      const currentActive = get().activeProject;
      if (projectsList.length > 0) {
        if (!currentActive || !projectsList.some(p => p.id === currentActive.id)) {
          set({ activeProject: projectsList[0] });
        }
      } else {
        set({ activeProject: null });
      }

      return projectsList;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },
}));
