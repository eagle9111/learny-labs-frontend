import { StateCreator } from 'zustand';
import { CoreSlice, ProjectDetailsState } from '../types';
import { TutorPersona, TutorLanguage, PriorKnowledgeLevel, TokenManagementLevel } from '@/core/interfaces/session.interface';
import { projectDetailsApiService } from '../../services/project_details_api.service';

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
      editedMaxTokens: project?.max_tokens_level || TokenManagementLevel.MEDIUM,
      editedPingTimeout: project?.ping_timeout_seconds ?? 8,
      editedSessionTimeout: project?.session_timeout_seconds ?? 25,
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
  fetchOptions: async () => {
    try {
      const [sessOpts, analyzerOpts] = await Promise.all([
        projectDetailsApiService.fetchSessionOptions(),
        projectDetailsApiService.fetchQuestionAnalyzerOptions()
      ]);
      set({ sessionOptions: sessOpts, analyzerOptions: analyzerOpts });
    } catch (err) {
      console.error("Failed to load options", err);
    }
  },
});
