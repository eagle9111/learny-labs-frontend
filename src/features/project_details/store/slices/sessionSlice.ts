import { StateCreator } from 'zustand';
import { SessionSlice, ProjectDetailsState } from '../types';
import { projectDetailsApiService } from '../../services/project_details_api.service';
import { deleteSessionAPI } from '@/core/services/session.service';
import { deleteProjectAPI } from '@/core/services/project.service';
import { showAlert } from '@/core/shared/alert';

export const createSessionSlice: StateCreator<
  ProjectDetailsState,
  [],
  [],
  SessionSlice
> = (set, get) => ({
  isNewSessionModalOpen: false,
  newSessionName: '',
  newSessionTime: 15,
  newSessionGoal: '',
  isCreatingSession: false,
  setIsNewSessionModalOpen: (isOpen) => set({ isNewSessionModalOpen: isOpen }),
  setNewSessionName: (name) => set({ newSessionName: name }),
  setNewSessionTime: (time) => set({ newSessionTime: time }),
  setNewSessionGoal: (goal) => set({ newSessionGoal: goal }),
  createSession: async () => {
    const { project, newSessionName, newSessionTime, newSessionGoal, updateProjectInState } = get();
    if (!project) return;
    if (!newSessionName.trim()) {
      showAlert.error("Session name is required");
      return;
    }
    if (newSessionTime < 15 || newSessionTime > 60) {
      showAlert.error("Session duration must be between 15 and 60 minutes");
      return;
    }
    set({ isCreatingSession: true });
    try {
      const newSession = await projectDetailsApiService.createSessionInProject(
        project.id, 
        newSessionName.trim(), 
        newSessionTime,
        newSessionGoal.trim() || undefined
      );
      updateProjectInState({ sessions: [...(project.sessions || []), newSession] });
      set({ isNewSessionModalOpen: false, newSessionGoal: '' });
      showAlert.success("Session created successfully!");
    } finally {
      set({ isCreatingSession: false });
    }
  },
  deleteSession: async (sessionId) => {
    const { project, updateProjectInState } = get();
    if (!project) return;
    await deleteSessionAPI(sessionId);
    updateProjectInState({
      sessions: (project.sessions || []).filter((s) => s.id !== sessionId),
    });
  },
  deleteProject: async () => {
    const { project } = get();
    if (!project) return;
    await deleteProjectAPI(project.id);
  }
});
