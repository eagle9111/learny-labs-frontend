import { 
  fetchSession as fetchSessionApi, 
  fetchSessionOptions as fetchSessionOptionsApi,
  updateSession as updateSessionApi, 
  deleteDocumentAPI as deleteDocumentApi, 
  updateQuestionAnalyzer as updateQuestionAnalyzerApi, 
  fetchQuestionAnalyzerOptions as fetchQuestionAnalyzerOptionsApi, 
  fetchSessionDocuments as fetchSessionDocumentsApi, 
  fetchSessionTranscripts as fetchSessionTranscriptsApi, 
  fetchSessionQuestionAnalyzer as fetchSessionQuestionAnalyzerApi,
  AnalyzerOptionsResponse 
} from '@/core/services/session.service';
import { Session, QuestionAnalyzer, SessionDocument, SessionTranscript } from '@/core/interfaces/session.interface';
import { SessionOptions } from '@/core/interfaces/session-ui.interface';

export type { AnalyzerOptionsResponse };

export const sessionDetailsApiService = {
  fetchSession: async (id: string): Promise<Session> => {
    return await fetchSessionApi(id);
  },
  fetchSessionOptions: async (): Promise<SessionOptions> => {
    return await fetchSessionOptionsApi();
  },
  updateSession: async (id: string, payload: Record<string, unknown>): Promise<Session> => {
    return await updateSessionApi(id, payload);
  },
  deleteDocument: async (documentId: string): Promise<unknown> => {
    return await deleteDocumentApi(documentId);
  },
  updateQuestionAnalyzer: async (id: string, payload: Record<string, unknown>): Promise<QuestionAnalyzer> => {
    return await updateQuestionAnalyzerApi(id, payload);
  },
  fetchQuestionAnalyzerOptions: async (): Promise<AnalyzerOptionsResponse> => {
    return await fetchQuestionAnalyzerOptionsApi();
  },
  fetchSessionDocuments: async (id: string): Promise<SessionDocument[]> => {
    return await fetchSessionDocumentsApi(id);
  },
  fetchSessionTranscripts: async (id: string): Promise<SessionTranscript[]> => {
    return await fetchSessionTranscriptsApi(id);
  },
  fetchSessionQuestionAnalyzer: async (id: string): Promise<QuestionAnalyzer | null> => {
    return await fetchSessionQuestionAnalyzerApi(id);
  }
};
