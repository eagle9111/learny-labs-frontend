import { useState, useEffect } from 'react';
import { Project, TutorPersona, TutorLanguage, PriorKnowledgeLevel } from '@/core/interfaces/session.interface';
import { SessionOptions } from '@/core/interfaces/session-ui.interface';
import { projectDetailsApiService } from '../services/project_details_api.service';
import { ProjectDetailsFormatterService } from '../services/project_details_formatter.service';
import { showAlert } from '@/core/shared/alert';

export const useProjectOverview = (project: Project, onUpdate?: (updated: Project) => void) => {
  const [isEditingOverview, setIsEditingOverview] = useState(false);
  const [editedTutorPersona, setEditedTutorPersona] = useState(project.tutor_persona || TutorPersona.ENCOURAGING);
  const [editedLanguage, setEditedLanguage] = useState(project.language || TutorLanguage.ENGLISH);
  const [editedPriorKnowledge, setEditedPriorKnowledge] = useState(project.prior_knowledge || PriorKnowledgeLevel.NONE);
  const [isSavingOverview, setIsSavingOverview] = useState(false);
  const [sessionOptions, setSessionOptions] = useState<SessionOptions | null>(null);

  useEffect(() => {
    projectDetailsApiService.fetchSessionOptions()
      .then((opts) => setSessionOptions(opts))
      .catch((err) => console.error("Failed to load session options:", err));
  }, []);

  const saveProjectOverview = async () => {
    setIsSavingOverview(true);
    try {
      const updated = await projectDetailsApiService.updateProject(project.id, {
        tutor_persona: editedTutorPersona,
        language: editedLanguage,
        prior_knowledge: editedPriorKnowledge
      });
      if (onUpdate) onUpdate(updated);
      setIsEditingOverview(false);
      showAlert.success("Project configuration updated");
    } catch (err) {
      // Handled by API interceptor
    } finally {
      setIsSavingOverview(false);
    }
  };

  const cancelOverviewEdit = () => {
    setIsEditingOverview(false);
    setEditedTutorPersona(project.tutor_persona || TutorPersona.ENCOURAGING);
    setEditedLanguage(project.language || TutorLanguage.ENGLISH);
    setEditedPriorKnowledge(project.prior_knowledge || PriorKnowledgeLevel.NONE);
  };

  const tutorPersonaOptions = ProjectDetailsFormatterService.getTutorPersonaOptions(sessionOptions);
  const tutorLanguageOptions = ProjectDetailsFormatterService.getTutorLanguageOptions(sessionOptions);
  const priorKnowledgeOptions = ProjectDetailsFormatterService.getPriorKnowledgeOptions(sessionOptions);

  return {
    isEditingOverview,
    editedTutorPersona,
    editedLanguage,
    editedPriorKnowledge,
    isSavingOverview,
    tutorPersonaOptions,
    tutorLanguageOptions,
    priorKnowledgeOptions,
    setEditedTutorPersona,
    setEditedLanguage,
    setEditedPriorKnowledge,
    setIsEditingOverview,
    saveSessionOverview: saveProjectOverview,
    cancelOverviewEdit
  };
};
