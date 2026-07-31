import { 
  fetchSession as fetchSessionApi, 
  fetchSessionTranscripts as fetchSessionTranscriptsApi, 
  fetchSessionBoardNotes as fetchSessionBoardNotesApi, 
  fetchSessionDocuments as fetchSessionDocumentsApi, 
  deleteDocumentAPI as deleteDocumentApi, 
  updateSession as updateSessionApi
} from '@/core/services/session.service';
import { Session, SessionTranscript, SessionBoardNote, ProjectDocument } from '@/core/interfaces/session.interface';

export const classroomApiService = {
  fetchSession: async (id: string): Promise<Session> => {
    return await fetchSessionApi(id);
  },
  fetchSessionTranscripts: async (id: string): Promise<SessionTranscript[]> => {
    return await fetchSessionTranscriptsApi(id) as SessionTranscript[];
  },
  fetchSessionBoardNotes: async (id: string): Promise<SessionBoardNote[]> => {
    return await fetchSessionBoardNotesApi(id);
  },
  fetchSessionDocuments: async (id: string): Promise<ProjectDocument[]> => {
    return await fetchSessionDocumentsApi(id);
  },
  deleteDocument: async (documentId: string): Promise<unknown> => {
    return await deleteDocumentApi(documentId);
  },
  updateSession: async (id: string, payload: Record<string, unknown>): Promise<Session> => {
    return await updateSessionApi(id, payload);
  }
};
