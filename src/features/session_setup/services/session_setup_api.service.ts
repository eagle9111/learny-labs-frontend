import { 
  createSession as createSessionApi, 
  updateSession as updateSessionApi, 
  fetchSessionOptions as fetchSessionOptionsApi, 
  uploadDocument as uploadDocumentApi, 
  deleteDocumentAPI as deleteDocumentApi
} from '@/core/services/session.service';
import { Session } from '@/core/interfaces/session.interface';
import { SessionOptions } from '@/core/interfaces/session-ui.interface';
import { AxiosProgressEvent } from '@/core/apis/api_helpers';

export const sessionSetupApiService = {
  createSession: async (payload: Record<string, unknown>): Promise<Session> => {
    return await createSessionApi(payload);
  },
  updateSession: async (id: string, payload: Record<string, unknown>): Promise<Session> => {
    return await updateSessionApi(id, payload);
  },
  fetchSessionOptions: async (): Promise<SessionOptions> => {
    return await fetchSessionOptionsApi();
  },
  uploadDocument: async (
    file: File, 
    sessionId?: string | null, 
    onUploadProgress?: (progressEvent: AxiosProgressEvent) => void
  ): Promise<unknown> => {
    return await uploadDocumentApi(file, sessionId, onUploadProgress);
  },
  deleteDocument: async (documentId: string): Promise<unknown> => {
    return await deleteDocumentApi(documentId);
  }
};
