import { useState } from 'react';
import { Session } from '@/core/interfaces/session.interface';
import { sessionDetailsApiService } from '../services/session_details_api.service';
import { showAlert } from '@/core/shared/alert';

export const useSessionTitle = (session: Session, onUpdate?: (updated: Session) => void) => {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(session.name);
  const [isSavingTitle, setIsSavingTitle] = useState(false);

  const saveSessionTitle = async () => {
    if (!editedTitle.trim()) {
      showAlert.error("Title cannot be empty");
      return;
    }
    
    setIsSavingTitle(true);
    try {
      const updated = await sessionDetailsApiService.updateSession(session.id, { name: editedTitle.trim() });
      if (onUpdate) onUpdate(updated);
      setIsEditingTitle(false);
      showAlert.success("Session name updated");
    } catch (err) {
      // Handled by API interceptor
    } finally {
      setIsSavingTitle(false);
    }
  };

  const cancelTitleEdit = () => {
    setIsEditingTitle(false);
    setEditedTitle(session.name);
  };

  return {
    isEditingTitle,
    editedTitle,
    isSavingTitle,
    setEditedTitle,
    setIsEditingTitle,
    saveSessionTitle,
    cancelTitleEdit
  };
};
