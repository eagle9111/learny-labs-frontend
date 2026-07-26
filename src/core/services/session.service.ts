import { AxiosProgressEvent } from 'axios';
import { getRequest, postRequest, patchRequest, deleteRequest } from '@/core/apis/api_helpers';
import { Session, SessionTranscript, SessionBoardNote, SessionDocument, QuestionAnalyzer } from '../interfaces/session.interface';
import { SessionOptions } from '../interfaces/session-ui.interface';

export const uploadDocument = async (
  file: File, 
  sessionId: string, 
  onUploadProgress?: (progressEvent: AxiosProgressEvent) => void
): Promise<unknown> => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('session_id', sessionId);
  return postRequest<unknown, FormData>('/documents/', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress
  });
};

export const createSession = async (payload: Record<string, unknown>): Promise<Session> => {
  return postRequest<Session, Record<string, unknown>>('/sessions/', payload);
};

export const fetchSessionOptions = async (): Promise<SessionOptions> => {
  return getRequest<SessionOptions>('/sessions/options');
};

export const fetchSession = async (id: string): Promise<Session> => {
  return getRequest<Session>(`/sessions/${id}`);
};

export const fetchUserSessions = async (): Promise<Session[]> => {
  return getRequest<Session[]>('/sessions/');
};

export const updateSession = async (id: string, payload: Record<string, unknown>): Promise<Session> => {
  return patchRequest<Session, Record<string, unknown>>(`/sessions/${id}`, payload);
};

export const deleteDocumentAPI = async (documentId: string): Promise<unknown> => {
  return deleteRequest<unknown>(`/documents/${documentId}`);
};

export const fetchSessionTranscripts = async (id: string): Promise<SessionTranscript[]> => {
  return getRequest<SessionTranscript[]>(`/sessions/${id}/transcripts`);
};

export const fetchSessionBoardNotes = async (id: string): Promise<SessionBoardNote[]> => {
  return getRequest<SessionBoardNote[]>(`/sessions/${id}/board-notes`);
};

export const fetchSessionDocuments = async (id: string): Promise<SessionDocument[]> => {
  return getRequest<SessionDocument[]>(`/sessions/${id}/documents`);
};

export interface AnalyzerOptionsResponse {
  subjects: { value: string; label: string }[];
  grade_levels: { value: string; label: string }[];
  curriculums: { code: string; name: string; flag: string; label: string; value?: string }[];
}

export const fetchSessionQuestionAnalyzer = async (id: string): Promise<QuestionAnalyzer | null> => {
  return getRequest<QuestionAnalyzer | null>(`/sessions/${id}/question-analyzer`);
};

export const updateQuestionAnalyzer = async (id: string, payload: Record<string, unknown>): Promise<QuestionAnalyzer> => {
  return patchRequest<QuestionAnalyzer, Record<string, unknown>>(`/question-analyzers/${id}`, payload);
};

export const fetchQuestionAnalyzerOptions = async (): Promise<AnalyzerOptionsResponse> => {
  return getRequest<AnalyzerOptionsResponse>(`/question-analyzers/options`);
};
