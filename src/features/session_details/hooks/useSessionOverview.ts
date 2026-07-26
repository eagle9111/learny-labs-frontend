import { useState, useEffect } from 'react';
import { Session, TutorPersona, TutorLanguage, PriorKnowledgeLevel } from '@/core/interfaces/session.interface';
import { SessionOptions } from '@/core/interfaces/session-ui.interface';
import { sessionDetailsApiService } from '../services/session_details_api.service';
import { SessionDetailsFormatterService } from '../services/session_details_formatter.service';
import { showAlert } from '@/core/shared/alert';

export const useSessionOverview = (session: Session, onUpdate?: (updated: Session) => void) => {
  const [isEditingOverview, setIsEditingOverview] = useState(false);
  const [editedLearningGoal, setEditedLearningGoal] = useState(session.learning_goal || '');
  const [editedTutorPersona, setEditedTutorPersona] = useState(session.tutor_persona || TutorPersona.ENCOURAGING);
  const [editedLanguage, setEditedLanguage] = useState(session.language || TutorLanguage.ENGLISH);
  const [editedPriorKnowledge, setEditedPriorKnowledge] = useState(session.prior_knowledge || PriorKnowledgeLevel.NONE);
  const [isSavingOverview, setIsSavingOverview] = useState(false);
  const [sessionOptions, setSessionOptions] = useState<SessionOptions | null>(null);

  useEffect(() => {
    sessionDetailsApiService.fetchSessionOptions()
      .then((opts) => setSessionOptions(opts))
      .catch((err) => console.error("Failed to load session options:", err));
  }, []);

  const saveSessionOverview = async () => {
    setIsSavingOverview(true);
    try {
      const updated = await sessionDetailsApiService.updateSession(session.id, {
        learning_goal: editedLearningGoal.trim(),
        tutor_persona: editedTutorPersona,
        language: editedLanguage,
        prior_knowledge: editedPriorKnowledge
      });
      if (onUpdate) onUpdate(updated);
      setIsEditingOverview(false);
      showAlert.success("Session overview updated");
    } catch (err) {
      // Handled by API interceptor
    } finally {
      setIsSavingOverview(false);
    }
  };

  const cancelOverviewEdit = () => {
    setIsEditingOverview(false);
    setEditedLearningGoal(session.learning_goal || '');
    setEditedTutorPersona(session.tutor_persona || TutorPersona.ENCOURAGING);
    setEditedLanguage(session.language || TutorLanguage.ENGLISH);
    setEditedPriorKnowledge(session.prior_knowledge || PriorKnowledgeLevel.NONE);
  };

  const timePercent = SessionDetailsFormatterService.calculateTimePercent(session.time_consumed_minutes, session.max_time_minutes);

  const tutorPersonaOptions = SessionDetailsFormatterService.getTutorPersonaOptions(sessionOptions);
  const tutorLanguageOptions = SessionDetailsFormatterService.getTutorLanguageOptions(sessionOptions);
  const priorKnowledgeOptions = SessionDetailsFormatterService.getPriorKnowledgeOptions(sessionOptions);

  return {
    isEditingOverview,
    editedLearningGoal,
    editedTutorPersona,
    editedLanguage,
    editedPriorKnowledge,
    isSavingOverview,
    timePercent,
    tutorPersonaOptions,
    tutorLanguageOptions,
    priorKnowledgeOptions,
    setEditedLearningGoal,
    setEditedTutorPersona,
    setEditedLanguage,
    setEditedPriorKnowledge,
    setIsEditingOverview,
    saveSessionOverview,
    cancelOverviewEdit
  };
};
