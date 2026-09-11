import { StateCreator } from 'zustand';
import { CoreSlice, ProjectDetailsState } from '../types';
import { TutorPersona, TutorLanguage, PriorKnowledgeLevel } from '@/core/interfaces/session.interface';
import { projectDetailsApiService } from '../../services/project_details_api.service';

import { VoicesAPI } from '../../services/voices_api.service';

export const createCoreSlice: StateCreator<
  ProjectDetailsState,
  [],
  [],
  CoreSlice
> = (set, get) => ({
  project: null,
  setProject: (project) => {
    set({ 
      project,
      // Initialize edit fields across slices
      editedTitle: project?.name || '',
      editedTutorPersona: project?.tutor_persona || TutorPersona.ENCOURAGING,
      editedLanguage: project?.language || TutorLanguage.ENGLISH,
      editedPriorKnowledge: project?.prior_knowledge || PriorKnowledgeLevel.NONE,
      editedSubject: project?.subject || '',
      editedGradeLevel: project?.grade_level || '',
      editedCurriculum: project?.curriculum || '',
      editedPingTimeout: Math.max(30, project?.ping_timeout_seconds ?? 30),
      editedSessionTimeout: Math.max(100, project?.session_timeout_seconds ?? 100),
      selectedTranscriptSessionId: project?.sessions && project.sessions.length > 0 
        ? [...project.sessions].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0].id 
        : ''
    });
  },
  updateProjectInState: (updates) => {
    const { project } = get();
    if (project) {
      set({ project: { ...project, ...updates } });
    }
  },
  isSaving: false,
  setIsSaving: (isSaving) => set({ isSaving }),
  sessionOptions: null,
  analyzerOptions: null,
  availableVoices: [],
  isLoadingOptions: false,
  fetchOptions: async (force = false) => {
    const state = get();
    if (!force && state.sessionOptions && state.analyzerOptions && state.availableVoices.length > 0) {
      return;
    }

    if (state.isLoadingOptions && !force) {
      return;
    }

    set({ isLoadingOptions: true });
    try {
      const [sessOpts, analyzerOpts, voicesRes] = await Promise.all([
        projectDetailsApiService.fetchSessionOptions(),
        projectDetailsApiService.fetchQuestionAnalyzerOptions(),
        VoicesAPI.getAvailableVoices()
      ]);
      set({
        sessionOptions: sessOpts,
        analyzerOptions: analyzerOpts,
        availableVoices: voicesRes.voices,
        isLoadingOptions: false,
      });
    } catch (err) {
      console.error("Failed to load options", err);
      set({ isLoadingOptions: false });
    }
  },
});
