import { StateCreator } from 'zustand';
import { TitleSlice, ProjectDetailsState } from '../types';
import { projectDetailsApiService } from '../../services/project_details_api.service';
import { showAlert } from '@/core/shared/alert';
import { validateSafeText } from '@/core/utils/sanitizer';

export const createTitleSlice: StateCreator<
  ProjectDetailsState,
  [],
  [],
  TitleSlice
> = (set, get) => ({
  isEditingTitle: false,
  editedTitle: '',
  setIsEditingTitle: (isEditing) => set({ isEditingTitle: isEditing }),
  setEditedTitle: (title) => set({ editedTitle: title }),
  saveTitle: async () => {
    const { project, editedTitle, updateProjectInState } = get();
    if (!project) return;

    const validation = validateSafeText(editedTitle, 'Project name', 100);
    if (!validation.isValid) {
      showAlert.error(validation.error || 'Invalid project name');
      return;
    }

    set({ isSaving: true });
    try {
      const updated = await projectDetailsApiService.updateProject(project.id, {
        name: validation.cleanedText,
      });
      updateProjectInState(updated);
      const { useProjectStore } = await import('@/core/store/projectStore');
      await useProjectStore.getState().fetchProjects();
      set({ isEditingTitle: false });
      showAlert.success('Project name updated successfully');
    } finally {
      set({ isSaving: false });
    }
  },
  cancelTitleEdit: () => {
    const { project } = get();
    set({ isEditingTitle: false, editedTitle: project?.name || '' });
  },
});
