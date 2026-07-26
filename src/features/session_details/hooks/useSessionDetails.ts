import { useState, useEffect } from 'react';
import { Session, SessionTranscript } from '@/core/interfaces/session.interface';
import { useSessionTitle } from './useSessionTitle';
import { useSessionOverview } from './useSessionOverview';
import { useSessionAnalyzer } from './useSessionAnalyzer';
import { useSessionDocuments } from './useSessionDocuments';

export const useSessionDetails = (session: Session, onUpdate?: (updated: Session) => void) => {
  const [transcripts, setTranscripts] = useState<SessionTranscript[]>(session.transcripts || []);

  // Update transcripts state if prop updates
  useEffect(() => {
    if (session.transcripts) {
      setTranscripts(session.transcripts);
    }
  }, [session.transcripts]);

  const titleHook = useSessionTitle(session, onUpdate);
  const overviewHook = useSessionOverview(session, onUpdate);
  const analyzerHook = useSessionAnalyzer(session, onUpdate);
  const docsHook = useSessionDocuments(session, onUpdate);

  // Sync documents and analyzer hook state when session prop changes
  useEffect(() => {
    docsHook.setDocuments(session.documents || []);
    analyzerHook.setAnalyzer(session.question_analyzer || null);
  }, [session]);

  const isSaving = titleHook.isSavingTitle || overviewHook.isSavingOverview || analyzerHook.isSavingAnalyzer;

  return {
    state: {
      isSaving,
      transcripts,
      
      // Title logic
      isEditingTitle: titleHook.isEditingTitle,
      editedTitle: titleHook.editedTitle,
      
      // Overview logic
      isEditingOverview: overviewHook.isEditingOverview,
      editedLearningGoal: overviewHook.editedLearningGoal,
      editedTutorPersona: overviewHook.editedTutorPersona,
      editedLanguage: overviewHook.editedLanguage,
      editedPriorKnowledge: overviewHook.editedPriorKnowledge,
      timePercent: overviewHook.timePercent,
      
      // Analyzer logic
      analyzer: analyzerHook.analyzer,
      isEditingAnalyzer: analyzerHook.isEditingAnalyzer,
      editedSubject: analyzerHook.editedSubject,
      editedGradeLevel: analyzerHook.editedGradeLevel,
      editedCurriculum: analyzerHook.editedCurriculum,
      editedObjectives: analyzerHook.editedObjectives,

      // Documents logic
      documents: docsHook.documents,

      // Backend dynamic options
      analyzerOptions: analyzerHook.analyzerOptions,
      subjectOptions: analyzerHook.subjectOptions,
      gradeLevelOptions: analyzerHook.gradeLevelOptions,
      curriculumOptions: analyzerHook.curriculumOptions,

      // Overview static options
      tutorPersonaOptions: overviewHook.tutorPersonaOptions,
      tutorLanguageOptions: overviewHook.tutorLanguageOptions,
      priorKnowledgeOptions: overviewHook.priorKnowledgeOptions
    },
    actions: {
      // Title actions
      setIsEditingTitle: titleHook.setIsEditingTitle,
      setEditedTitle: titleHook.setEditedTitle,
      saveSessionTitle: titleHook.saveSessionTitle,
      cancelTitleEdit: titleHook.cancelTitleEdit,
      
      // Overview actions
      setIsEditingOverview: overviewHook.setIsEditingOverview,
      setEditedLearningGoal: overviewHook.setEditedLearningGoal,
      setEditedTutorPersona: overviewHook.setEditedTutorPersona,
      setEditedLanguage: overviewHook.setEditedLanguage,
      setEditedPriorKnowledge: overviewHook.setEditedPriorKnowledge,
      saveSessionOverview: overviewHook.saveSessionOverview,
      cancelOverviewEdit: overviewHook.cancelOverviewEdit,
      
      // Analyzer actions
      setIsEditingAnalyzer: analyzerHook.setIsEditingAnalyzer,
      setEditedSubject: analyzerHook.setEditedSubject,
      setEditedGradeLevel: analyzerHook.setEditedGradeLevel,
      setEditedCurriculum: analyzerHook.setEditedCurriculum,
      setEditedObjectives: analyzerHook.setEditedObjectives,
      saveAnalyzerDetails: analyzerHook.saveAnalyzerDetails,
      cancelAnalyzerEdit: analyzerHook.cancelAnalyzerEdit,

      // Documents actions
      addDocument: docsHook.addDocument,
      removeDocument: docsHook.removeDocument,
      fetchDocuments: docsHook.fetchDocuments
    }
  };
};
