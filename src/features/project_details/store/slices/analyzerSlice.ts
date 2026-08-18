import { StateCreator } from 'zustand';
import { AnalyzerSlice, ProjectDetailsState } from '../types';
import { projectDetailsApiService } from '../../services/project_details_api.service';
import { showAlert } from '@/core/shared/alert';
import { validateSafeText } from '@/core/utils/sanitizer';

export const createAnalyzerSlice: StateCreator<
  ProjectDetailsState,
  [],
  [],
  AnalyzerSlice
> = (set, get) => ({
  editedSubject: '',
  editedGradeLevel: '',
  editedCurriculum: '',
  setEditedSubject: (s) => set({ editedSubject: s }),
  setEditedGradeLevel: (s) => set({ editedGradeLevel: s }),
  setEditedCurriculum: (s) => set({ editedCurriculum: s }),
  saveAnalyzer: async () => {
    const {
      project,
      editedSubject,
      editedGradeLevel,
      editedCurriculum,
      updateProjectInState,
    } = get();
    if (!project) return;

    let cleanSubject: string | null = null;
    if (editedSubject && editedSubject.trim()) {
      const subjectValidation = validateSafeText(editedSubject, 'Subject', 100);
      if (!subjectValidation.isValid) {
        showAlert.error(subjectValidation.error || 'Invalid subject');
        return;
      }
      cleanSubject = subjectValidation.cleanedText;
    }

    set({ isSaving: true });
    try {
      const updated = await projectDetailsApiService.updateProject(project.id, {
        subject: cleanSubject,
        grade_level: editedGradeLevel || null,
        curriculum: editedCurriculum || null,
      });
      updateProjectInState(updated);
      showAlert.success('Project scope updated');
    } finally {
      set({ isSaving: false });
    }
  },
  cancelAnalyzerEdit: () => {
    const { project } = get();
    set({
      editedSubject: project?.subject || '',
      editedGradeLevel: project?.grade_level || '',
      editedCurriculum: project?.curriculum || '',
    });
  },
});
