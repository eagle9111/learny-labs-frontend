import { SessionDocument } from '@/core/interfaces/session.interface';
import { sessionDetailsApiService } from './session_details_api.service';

export class SessionDocumentService {
  public static async loadDocuments(sessionId: string): Promise<SessionDocument[]> {
    return await sessionDetailsApiService.fetchSessionDocuments(sessionId);
  }

  public static addDocument(currentDocs: SessionDocument[], newDoc: SessionDocument): SessionDocument[] {
    return [...currentDocs, newDoc];
  }

  public static async removeDocument(currentDocs: SessionDocument[], index: number): Promise<SessionDocument[]> {
    const docToRemove = currentDocs[index];
    if (docToRemove && docToRemove.id) {
      await sessionDetailsApiService.deleteDocument(docToRemove.id);
    }
    return currentDocs.filter((_, i) => i !== index);
  }
}
