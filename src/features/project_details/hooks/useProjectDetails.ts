import { useState, useEffect } from 'react';
import { Project, SessionTranscript } from '@/core/interfaces/session.interface';
import { useProjectTitle } from './useProjectTitle';
import { useProjectOverview } from './useProjectOverview';
import { useProjectAnalyzer } from './useProjectAnalyzer';
import { useProjectDocuments } from './useProjectDocuments';
import { projectDetailsApiService } from '../services/project_details_api.service';
import { showAlert } from '@/core/shared/alert';

export const useProjectDetails = (project: Project, onUpdate?: (updated: Project) => void) => {
  const [transcripts, setTranscripts] = useState<SessionTranscript[]>([]);
  const [isDocsSidebarOpen, setIsDocsSidebarOpen] = useState(false);
  
  // New Session Creation Modal State
  const [isNewSessionModalOpen, setIsNewSessionModalOpen] = useState(false);
  const [newSessionName, setNewSessionName] = useState('');
  const [newSessionTime, setNewSessionTime] = useState(15);
  const [newSessionGoal, setNewSessionGoal] = useState('');
  const [isCreatingSession, setIsCreatingSession] = useState(false);

  const titleHook = useProjectTitle(project, onUpdate);
  const overviewHook = useProjectOverview(project, onUpdate);
  const analyzerHook = useProjectAnalyzer(project, onUpdate);
  const docsHook = useProjectDocuments(project, onUpdate);


  const openDocsSidebar = async () => {
    const success = await docsHook.fetchDocuments();
    if (success) {
      setIsDocsSidebarOpen(true);
    }
  };

  const handleCreateSession = async (e: React.FormEvent, routerPush: (url: string) => void) => {
    e.preventDefault();
    if (!newSessionName.trim()) {
      showAlert.error("Session name is required");
      return;
    }
    
    setIsCreatingSession(true);
    try {
      const newSession = await projectDetailsApiService.createSessionInProject(
        project.id, 
        newSessionName.trim(), 
        newSessionTime,
        newSessionGoal.trim() || undefined
      );
      showAlert.success("Session created successfully!");
      routerPush(`/classroom/${newSession.id}`);
    } catch (err: unknown) {
      // API handler shows alert
    } finally {
      setIsCreatingSession(false);
      setIsNewSessionModalOpen(false);
      setNewSessionGoal('');
    }
  };

  const isSaving = titleHook.isSavingTitle || overviewHook.isSavingOverview || analyzerHook.isSavingAnalyzer;

  return {
    state: {
      isSaving,
      transcripts,
      isDocsSidebarOpen,
      
      // New Session Modal states
      isNewSessionModalOpen,
      newSessionName,
      newSessionTime,
      newSessionGoal,
      isCreatingSession,
      
      // Title logic
      isEditingTitle: titleHook.isEditingTitle,
      editedTitle: titleHook.editedTitle,
      
      // Overview logic
      isEditingOverview: overviewHook.isEditingOverview,
      editedTutorPersona: overviewHook.editedTutorPersona,
      editedLanguage: overviewHook.editedLanguage,
      editedPriorKnowledge: overviewHook.editedPriorKnowledge,
      
      // Analyzer/Scope logic
      isEditingAnalyzer: analyzerHook.isEditingAnalyzer,
      editedSubject: analyzerHook.editedSubject,
      editedGradeLevel: analyzerHook.editedGradeLevel,
      editedCurriculum: analyzerHook.editedCurriculum,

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
      setIsDocsSidebarOpen,
      setIsNewSessionModalOpen,
      setNewSessionName,
      setNewSessionTime,
      setNewSessionGoal,
      openDocsSidebar,
      handleCreateSession,

      // Title actions
      setIsEditingTitle: titleHook.setIsEditingTitle,
      setEditedTitle: titleHook.setEditedTitle,
      saveSessionTitle: titleHook.saveSessionTitle,
      cancelTitleEdit: titleHook.cancelTitleEdit,
      
      // Overview actions
      setIsEditingOverview: overviewHook.setIsEditingOverview,
      setEditedTutorPersona: overviewHook.setEditedTutorPersona,
      setEditedLanguage: overviewHook.setEditedLanguage,
      setEditedPriorKnowledge: overviewHook.setEditedPriorKnowledge,
      saveSessionOverview: overviewHook.saveSessionOverview,
      cancelOverviewEdit: overviewHook.cancelOverviewEdit,
      
      // Analyzer/Scope actions
      setIsEditingAnalyzer: analyzerHook.setIsEditingAnalyzer,
      setEditedSubject: analyzerHook.setEditedSubject,
      setEditedGradeLevel: analyzerHook.setEditedGradeLevel,
      setEditedCurriculum: analyzerHook.setEditedCurriculum,
      saveAnalyzerDetails: analyzerHook.saveAnalyzerDetails,
      cancelAnalyzerEdit: analyzerHook.cancelAnalyzerEdit,

      // Documents actions
      addDocument: docsHook.addDocument,
      removeDocument: docsHook.removeDocument,
      fetchDocuments: docsHook.fetchDocuments
    }
  };
};
