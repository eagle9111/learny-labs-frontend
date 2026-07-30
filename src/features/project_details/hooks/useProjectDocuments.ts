import { useState } from 'react';
import { Project, ProjectDocument } from '@/core/interfaces/session.interface';
import { ProjectDocumentService } from '../services/project_document.service';

export const useProjectDocuments = (project: Project, onUpdate?: (updated: Project) => void) => {
  const [documents, setDocuments] = useState<ProjectDocument[]>([]);
  const [isFetchingDocs, setIsFetchingDocs] = useState<boolean>(false);

  const fetchDocuments = async (): Promise<boolean> => {
    if (!project.id) return false;
    setIsFetchingDocs(true);
    try {
      const docs = await ProjectDocumentService.loadDocuments(project.id);
      setDocuments(docs);
      // documents are fetched separately — just notify parent project changed without embedding docs in Project type
      if (onUpdate) onUpdate({ ...project });
      return true;
    } catch (err) {
      console.error('Failed to fetch project documents on project modal open:', err);
      return false;
    } finally {
      setIsFetchingDocs(false);
    }
  };

  const addDocument = (doc: ProjectDocument) => {
    const updatedDocs = ProjectDocumentService.addDocument(documents, doc);
    setDocuments(updatedDocs);
  };

  const removeDocument = async (index: number) => {
    try {
      const updatedDocs = await ProjectDocumentService.removeDocument(documents, index);
      setDocuments(updatedDocs);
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
