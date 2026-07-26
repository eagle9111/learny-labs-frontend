import { useState } from 'react';
import { Session, SessionDocument } from '@/core/interfaces/session.interface';
import { SessionDocumentService } from '../services/session_document.service';

export const useSessionDocuments = (session: Session, onUpdate?: (updated: Session) => void) => {
  const [documents, setDocuments] = useState<SessionDocument[]>(session.documents || []);
  const [isFetchingDocs, setIsFetchingDocs] = useState<boolean>(false);

  const fetchDocuments = async (): Promise<boolean> => {
    if (!session.id) return false;
    setIsFetchingDocs(true);
    try {
      const docs = await SessionDocumentService.loadDocuments(session.id);
      setDocuments(docs);
      if (onUpdate) onUpdate({ ...session, documents: docs });
      return true;
    } catch (err) {
      console.error('Failed to fetch session documents on folder modal open:', err);
      return false;
    } finally {
      setIsFetchingDocs(false);
    }
  };

  const addDocument = (doc: SessionDocument) => {
    const updatedDocs = SessionDocumentService.addDocument(documents, doc);
    setDocuments(updatedDocs);
    if (onUpdate) onUpdate({ ...session, documents: updatedDocs });
  };

  const removeDocument = async (index: number) => {
    try {
      const updatedDocs = await SessionDocumentService.removeDocument(documents, index);
      setDocuments(updatedDocs);
      if (onUpdate) onUpdate({ ...session, documents: updatedDocs });
    } catch (err) {
      // Handled by API interceptor
    }
  };

  return {
    documents,
    setDocuments,
    isFetchingDocs,
    fetchDocuments,
    addDocument,
    removeDocument
  };
};
