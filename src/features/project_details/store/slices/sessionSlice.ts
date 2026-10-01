import { StateCreator } from 'zustand';
import { SessionSlice, ProjectDetailsState } from '../types';
import { projectDetailsApiService } from '../../services/project_details_api.service';
import { deleteSessionAPI, updateSession } from '@/core/services/session.service';
import { deleteProjectAPI } from '@/core/services/project.service';
import { showAlert } from '@/core/shared/alert';
import { useAuthStore } from '@/core/store/authStore';
import { usePaymentStore } from '@/features/payment/store/paymentStore';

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
    if (!newSessionGoal.trim()) {
      showAlert.error("Learning goal is required");
      return;
    }
    set({ isCreatingSession: true });
    try {
      const newSession = await projectDetailsApiService.createSessionInProject(
        project.id, 
        newSessionName.trim(), 
        newSessionTime,
        newSessionGoal.trim()
      );
      updateProjectInState({ sessions: [...(project.sessions || []), newSession] });
      set({ isNewSessionModalOpen: false, newSessionGoal: '' });
      showAlert.success("Session created successfully!");

      // Immediately deduct credits from paymentStore and sync with backend
      const paymentStore = usePaymentStore.getState();
      const currentCredits = paymentStore.funds?.credits ?? useAuthStore.getState().user?.credits ?? 0;
      paymentStore.updateCredits(Math.max(0, currentCredits - newSessionTime));
      paymentStore.fetchFunds(true).catch(() => {});
      useAuthStore.getState().fetchUser().catch(() => {});
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create session';
      showAlert.error(msg);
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
  renameSession: async (sessionId, newName) => {
    const { project, updateProjectInState } = get();
    if (!project) return;
    try {
      await updateSession(sessionId, { name: newName });
      updateProjectInState({
        sessions: (project.sessions || []).map((s) => s.id === sessionId ? { ...s, name: newName } : s),
      });
      showAlert.success("Session renamed successfully");
    } catch (err) {
      showAlert.error("Failed to rename session");
    }
  },
  deleteProject: async () => {
    const { project } = get();
    if (!project) return;
    await deleteProjectAPI(project.id);
    const { useProjectStore } = await import('@/core/store/projectStore');
    await useProjectStore.getState().fetchProjects();
  },
  refreshSessions: async () => {
    const { project, updateProjectInState } = get();
    if (!project?.id) return;
    try {
      const freshSessions = await projectDetailsApiService.fetchProjectSessions(project.id);
      updateProjectInState({ sessions: freshSessions });
    } catch (err) {
      console.warn('[ProjectDetailsStore] Failed to refresh sessions:', err);
    }
  },
});
