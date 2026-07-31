import { StateCreator } from 'zustand';
import { TitleSlice, ProjectDetailsState } from '../types';
import { projectDetailsApiService } from '../../services/project_details_api.service';
import { showAlert } from '@/core/shared/alert';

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
    set({ isSaving: true });
    try {
      const updated = await projectDetailsApiService.updateProject(project.id, { name: editedTitle });
      updateProjectInState(updated);
      set({ isEditingTitle: false });
      showAlert.success("Project title updated");
    } finally {
      set({ isSaving: false });
    }
  },
  cancelTitleEdit: () => {
    const { project } = get();
    set({ isEditingTitle: false, editedTitle: project?.name || '' });
  },
});
