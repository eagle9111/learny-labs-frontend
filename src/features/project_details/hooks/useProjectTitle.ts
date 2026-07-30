import { useState } from 'react';
import { Project } from '@/core/interfaces/session.interface';
import { projectDetailsApiService } from '../services/project_details_api.service';
import { showAlert } from '@/core/shared/alert';

export const useProjectTitle = (project: Project, onUpdate?: (updated: Project) => void) => {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(project.name);
  const [isSavingTitle, setIsSavingTitle] = useState(false);

  const saveProjectTitle = async () => {
    if (!editedTitle.trim()) {
      showAlert.error("Title cannot be empty");
      return;
    }
    
    setIsSavingTitle(true);
    try {
      const updated = await projectDetailsApiService.updateProject(project.id, { name: editedTitle.trim() });
      if (onUpdate) onUpdate(updated);
      setIsEditingTitle(false);
      showAlert.success("Project name updated");
    } catch (err) {
      // Handled by API interceptor
    } finally {
      setIsSavingTitle(false);
    }
  };

  const cancelTitleEdit = () => {
    setIsEditingTitle(false);
    setEditedTitle(project.name);
  };

  return {
    isEditingTitle,
    editedTitle,
    isSavingTitle,
    setEditedTitle,
    setIsEditingTitle,
    saveSessionTitle: saveProjectTitle,
    cancelTitleEdit
  };
};
