import { StateCreator } from 'zustand';
import { OverviewSlice, ProjectDetailsState } from '../types';
import { TutorPersona, TutorLanguage, PriorKnowledgeLevel, TokenManagementLevel } from '@/core/interfaces/session.interface';
import { projectDetailsApiService } from '../../services/project_details_api.service';
import { showAlert } from '@/core/shared/alert';

export const createOverviewSlice: StateCreator<
  ProjectDetailsState,
  [],
  [],
  OverviewSlice
> = (set, get) => ({
  editedTutorPersona: TutorPersona.ENCOURAGING,
  editedLanguage: TutorLanguage.ENGLISH,
  editedPriorKnowledge: PriorKnowledgeLevel.NONE,
  editedTutorVoice: "MALE",
  editedMaxTokens: TokenManagementLevel.MEDIUM,
  editedPingTimeout: 30,
  editedSessionTimeout: 100,
  setEditedTutorPersona: (p) => set({ editedTutorPersona: p }),
  setEditedLanguage: (l) => set({ editedLanguage: l }),
  setEditedPriorKnowledge: (p) => set({ editedPriorKnowledge: p }),
  setEditedTutorVoice: (v) => set({ editedTutorVoice: v }),
  setEditedMaxTokens: (t) => set({ editedMaxTokens: t }),
  setEditedPingTimeout: (timeout) => set({ editedPingTimeout: timeout }),
  setEditedSessionTimeout: (timeout) => set({ editedSessionTimeout: timeout }),
  saveOverview: async () => {
    const { project, editedTutorPersona, editedLanguage, editedPriorKnowledge, editedTutorVoice, editedMaxTokens, editedPingTimeout, editedSessionTimeout, updateProjectInState } = get();
    if (!project) return;
    set({ isSaving: true });
    try {
      const updated = await projectDetailsApiService.updateProject(project.id, {
        tutor_persona: editedTutorPersona,
        language: editedLanguage,
        prior_knowledge: editedPriorKnowledge,
        tutor_voice: editedTutorVoice,
        max_tokens_level: editedMaxTokens,
        ping_timeout_seconds: Math.max(30, Number(editedPingTimeout)),
        session_timeout_seconds: Math.max(100, Number(editedSessionTimeout))
      });
      updateProjectInState(updated);
      showAlert.success("Project configuration updated");
    } finally {
      set({ isSaving: false });
    }
  },
  cancelOverviewEdit: () => {
    const { project } = get();
    set({
      editedTutorPersona: project?.tutor_persona || TutorPersona.ENCOURAGING,
      editedLanguage: project?.language || TutorLanguage.ENGLISH,
      editedPriorKnowledge: project?.prior_knowledge || PriorKnowledgeLevel.NONE,
      editedTutorVoice: project?.tutor_voice || "MALE",
      editedMaxTokens: project?.max_tokens_level || TokenManagementLevel.MEDIUM,
      editedPingTimeout: Math.max(30, project?.ping_timeout_seconds ?? 30),
      editedSessionTimeout: Math.max(100, project?.session_timeout_seconds ?? 100)
    });
  },
});
