import { StateCreator } from 'zustand';
import { OverviewSlice, ProjectDetailsState } from '../types';
import { TutorPersona, TutorLanguage, PriorKnowledgeLevel } from '@/core/interfaces/session.interface';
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
  setEditedTutorPersona: (p) => set({ editedTutorPersona: p }),
  setEditedLanguage: (l) => set({ editedLanguage: l }),
  setEditedPriorKnowledge: (p) => set({ editedPriorKnowledge: p }),
  saveOverview: async () => {
    const { project, editedTutorPersona, editedLanguage, editedPriorKnowledge, updateProjectInState } = get();
    if (!project) return;
    set({ isSaving: true });
    try {
      const updated = await projectDetailsApiService.updateProject(project.id, {
        tutor_persona: editedTutorPersona,
        language: editedLanguage,
        prior_knowledge: editedPriorKnowledge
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
      editedPriorKnowledge: project?.prior_knowledge || PriorKnowledgeLevel.NONE
    });
  },
});
