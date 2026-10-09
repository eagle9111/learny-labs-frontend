import {
  fetchSession as fetchSessionApi,
  fetchSessionTranscripts as fetchSessionTranscriptsApi,
  clearSessionTranscriptsAPI,
  fetchSessionBoardNotes as fetchSessionBoardNotesApi,
  fetchSessionDocuments as fetchSessionDocumentsApi,
  deleteDocumentAPI as deleteDocumentApi,
  updateSession as updateSessionApi,
  fetchSessionActiveBoardItemsAPI as fetchSessionActiveBoardItemsApi,
  deleteActiveBoardItemAPI,
  updateActiveBoardItemAPI,
  triggerSessionIdlePingAPI,
  completeSessionAPI,
  transcribeAudioAPI
} from '@/core/services/session.service';
import { Session, SessionTranscript, SessionBoardNote, ProjectDocument, ActiveBoardItemResponse } from '@/core/interfaces/session.interface';

export const classroomApiService = {
  fetchSession: async (id: string): Promise<Session> => {
    return await fetchSessionApi(id);
  },
  fetchSessionTranscripts: async (id: string): Promise<SessionTranscript[]> => {
    return await fetchSessionTranscriptsApi(id) as SessionTranscript[];
  },
  clearSessionTranscripts: async (id: string): Promise<unknown> => {
    return await clearSessionTranscriptsAPI(id);
  },
  fetchSessionBoardNotes: async (id: string): Promise<SessionBoardNote[]> => {
    return await fetchSessionBoardNotesApi(id);
  },
  fetchSessionDocuments: async (id: string): Promise<ProjectDocument[]> => {
    return await fetchSessionDocumentsApi(id);
  },
  fetchSessionActiveBoardItems: async (id: string): Promise<ActiveBoardItemResponse[]> => {
    return (await fetchSessionActiveBoardItemsApi(id)) as ActiveBoardItemResponse[];
  },
  deleteActiveBoardItem: async (sessionId: string, itemId: string): Promise<unknown> => {
    return await deleteActiveBoardItemAPI(sessionId, itemId);
  },
  updateActiveBoardItem: async (sessionId: string, itemId: string, content: string): Promise<unknown> => {
    return await updateActiveBoardItemAPI(sessionId, itemId, content);
  },
  triggerSessionIdlePing: async (id: string): Promise<unknown> => {
    return await triggerSessionIdlePingAPI(id);
  },
  completeSession: async (id: string): Promise<unknown> => {
    return await completeSessionAPI(id);
  },
  deleteDocument: async (documentId: string): Promise<unknown> => {
    return await deleteDocumentApi(documentId);
  },
  updateSession: async (id: string, payload: Record<string, unknown>): Promise<Session> => {
    return await updateSessionApi(id, payload);
  },
  transcribeAudio: async (audioBlob: Blob, language?: string): Promise<string> => {
    try {
      const res = await transcribeAudioAPI(audioBlob, language);
      return res?.text || '';
    } catch (err) {
      console.warn('[ClassroomApi] Audio transcription error:', err);
      return '';
    }
  }
};

