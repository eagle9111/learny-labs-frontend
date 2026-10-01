import { Project, ProjectDocument, TutorPersona, TutorLanguage, PriorKnowledgeLevel } from '@/core/interfaces/session.interface';
import { SessionOptions } from '@/core/interfaces/session-ui.interface';
import { AnalyzerOptionsResponse } from '../services/project_details_api.service';
import { VoiceOption } from '../services/voices_api.service';

export interface CoreSlice {
  project: Project | null;
  setProject: (project: Project | null) => void;
  updateProjectInState: (updates: Partial<Project>) => void;
  isSaving: boolean;
  setIsSaving: (isSaving: boolean) => void;
  sessionOptions: SessionOptions | null;
  analyzerOptions: AnalyzerOptionsResponse | null;
  availableVoices: VoiceOption[];
  isLoadingOptions: boolean;
  fetchOptions: (force?: boolean) => Promise<void>;
}

export interface UiSlice {
  selectedTranscriptSessionId: string;
  setSelectedTranscriptSessionId: (id: string) => void;
  selectedMediaSessionId: string;
  setSelectedMediaSessionId: (id: string) => void;
  isFilterDrawerOpen: boolean;
  setIsFilterDrawerOpen: (isOpen: boolean) => void;
  isDocsSidebarOpen: boolean;
  setIsDocsSidebarOpen: (isOpen: boolean) => void;
  isQuizModalOpen: boolean;
  setIsQuizModalOpen: (isOpen: boolean) => void;
  isHardcoreModalOpen: boolean;
  setIsHardcoreModalOpen: (isOpen: boolean) => void;
  isAnyQuizGenerating: boolean;
  setIsAnyQuizGenerating: (isGenerating: boolean) => void;
  quizRefreshTrigger: number;
  triggerQuizRefresh: () => void;
  isProfilerModalOpen: boolean;
  setIsProfilerModalOpen: (isOpen: boolean) => void;
}

export interface TitleSlice {
  isEditingTitle: boolean;
  editedTitle: string;
  setIsEditingTitle: (isEditing: boolean) => void;
  setEditedTitle: (title: string) => void;
  saveTitle: () => Promise<void>;
  cancelTitleEdit: () => void;
}

export interface OverviewSlice {
  editedTutorPersona: TutorPersona;
  editedLanguage: TutorLanguage;
  editedPriorKnowledge: PriorKnowledgeLevel;
  editedTutorVoice: string;
  editedPingTimeout: number | string;
  editedSessionTimeout: number | string;
  editedVadInterruption: boolean;
  setEditedTutorPersona: (persona: TutorPersona) => void;
  setEditedLanguage: (lang: TutorLanguage) => void;
  setEditedPriorKnowledge: (pk: PriorKnowledgeLevel) => void;
  setEditedTutorVoice: (voice: string) => void;
  setEditedPingTimeout: (timeout: number | string) => void;
  setEditedSessionTimeout: (timeout: number | string) => void;
  setEditedVadInterruption: (enabled: boolean) => void;
  saveOverview: () => Promise<void>;
  cancelOverviewEdit: () => void;
}

export interface AnalyzerSlice {
  editedSubject: string;
  editedGradeLevel: string;
  editedCurriculum: string;
  setEditedSubject: (subject: string) => void;
  setEditedGradeLevel: (grade: string) => void;
  setEditedCurriculum: (curriculum: string) => void;
  saveAnalyzer: () => Promise<void>;
  cancelAnalyzerEdit: () => void;
}

export interface DocumentSlice {
  documents: ProjectDocument[];
  fetchDocuments: (projectId?: string) => Promise<boolean>;
  addDocument: (doc: ProjectDocument) => void;
  removeDocument: (docId: string) => Promise<boolean>;
}

export interface SessionSlice {
  isNewSessionModalOpen: boolean;
  newSessionName: string;
  newSessionTime: number;
  newSessionGoal: string;
  isCreatingSession: boolean;
  setIsNewSessionModalOpen: (isOpen: boolean) => void;
  setNewSessionName: (name: string) => void;
  setNewSessionTime: (time: number) => void;
  setNewSessionGoal: (goal: string) => void;
  createSession: () => Promise<void>;
  deleteSession: (sessionId: string) => Promise<void>;
  renameSession: (sessionId: string, newName: string) => Promise<void>;
  deleteProject: () => Promise<void>;
  refreshSessions: () => Promise<void>;
}

export type ProjectDetailsState = CoreSlice &
  UiSlice &
  TitleSlice &
  OverviewSlice &
  AnalyzerSlice &
  DocumentSlice &
  SessionSlice;
