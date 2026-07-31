import { useState, useEffect } from 'react';
import { Project, SessionTranscript } from '@/core/interfaces/session.interface';
import { useProjectTitle } from './useProjectTitle';
import { useProjectOverview } from './useProjectOverview';
import { useProjectAnalyzer } from './useProjectAnalyzer';
import { useProjectDocuments } from './useProjectDocuments';
import { projectDetailsApiService } from '../services/project_details_api.service';
import { showAlert } from '@/core/shared/alert';
import { useConfirm } from '@/core/contexts/ConfirmDialogContext';
import { deleteSessionAPI, fetchSessionTranscripts } from '@/core/services/session.service';
import { deleteProjectAPI } from '@/core/services/project.service';

export const useProjectDetails = (project: Project, onUpdate?: (updated: Project) => void) => {
  const [transcripts, setTranscripts] = useState<SessionTranscript[]>([]);
  const [selectedTranscriptSessionId, setSelectedTranscriptSessionId] = useState<string>('');
  const [isLoadingTranscripts, setIsLoadingTranscripts] = useState(false);
  const [isDocsSidebarOpen, setIsDocsSidebarOpen] = useState(false);

  useEffect(() => {
    if (selectedTranscriptSessionId) {
      setIsLoadingTranscripts(true);
      fetchSessionTranscripts(selectedTranscriptSessionId)
        .then((res) => setTranscripts(res as SessionTranscript[]))
        .catch(() => showAlert.error('Failed to load transcripts'))
        .finally(() => setIsLoadingTranscripts(false));
    } else {
      setTranscripts([]);
    }
  }, [selectedTranscriptSessionId]);
  
  useEffect(() => {
    if (!selectedTranscriptSessionId && project.sessions && project.sessions.length > 0) {
      const sortedSessions = [...project.sessions].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setSelectedTranscriptSessionId(sortedSessions[0].id);
    }
  }, [project.sessions, selectedTranscriptSessionId]);
  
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

  const handleCreateSession = async (e: React.FormEvent, _routerPush: (url: string) => void) => {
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
      if (onUpdate) {
        onUpdate({
          ...project,
          sessions: [...(project.sessions || []), newSession],
        });
      }
    } catch (err: unknown) {
      // API handler shows alert
    } finally {
      setIsCreatingSession(false);
      setIsNewSessionModalOpen(false);
      setNewSessionGoal('');
    }
  };

  const { confirm } = useConfirm();

  const handleDeleteSession = async (sessionId: string, sessionName: string) => {
    await confirm({
      title: 'Delete Session',
      message: `Are you sure you want to delete the session "${sessionName}"? This action is irreversible.`,
      confirmText: 'Delete',
      isDestructive: true,
      requiredInputText: sessionName,
      placeholderText: 'Type session name to delete',
      action: async () => {
        await deleteSessionAPI(sessionId);
        showAlert.success('Session deleted successfully!');
        if (onUpdate) {
          onUpdate({
            ...project,
            sessions: (project.sessions || []).filter((s) => s.id !== sessionId),
          });
        }
      },
    });
  };

  const handleDeleteProject = async (routerPush: (url: string) => void) => {
    if ((project.sessions?.length || 0) > 0) {
      showAlert.error('You must delete all sessions inside this project manually first.');
      return;
    }

    await confirm({
      title: 'Delete Project',
      message: `Are you sure you want to delete the project "${project.name}"? This action is irreversible.`,
      confirmText: 'Delete Project',
      isDestructive: true,
      action: async () => {
        await deleteProjectAPI(project.id);
        showAlert.success('Project deleted successfully!');
        routerPush('/');
      },
    });
  };

  const isSaving = titleHook.isSavingTitle || overviewHook.isSavingOverview || analyzerHook.isSavingAnalyzer;

  return {
    state: {
      isSaving,
      transcripts,
      selectedTranscriptSessionId,
      isLoadingTranscripts,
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
      setSelectedTranscriptSessionId,
      setIsNewSessionModalOpen,
      setNewSessionName,
      setNewSessionTime,
      setNewSessionGoal,
      openDocsSidebar,
      handleCreateSession,
      handleDeleteSession,
      handleDeleteProject,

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
