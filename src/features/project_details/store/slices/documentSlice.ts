import { StateCreator } from 'zustand';
import { DocumentSlice, ProjectDetailsState } from '../types';
import { projectDetailsApiService } from '../../services/project_details_api.service';
import { uploadProjectDocument } from '@/core/services/project.service';

export const createDocumentSlice: StateCreator<
  ProjectDetailsState,
  [],
  [],
  DocumentSlice
> = (set, get) => ({
  documents: [],
  fetchDocuments: async () => {
    const { project } = get();
    if (!project) return false;
    try {
      const docs = await projectDetailsApiService.fetchProjectDocuments(project.id);
      set({ documents: docs });
      return true;
    } catch {
      return false;
    }
  },
  addDocument: async (file) => {
    const { project, fetchDocuments } = get();
    if (!project) return false;
    try {
      await uploadProjectDocument(file, project.id);
      await fetchDocuments();
      return true;
    } catch {
      return false;
    }
  },
  removeDocument: async (docId) => {
    const { project, fetchDocuments } = get();
    if (!project) return false;
    try {
      await projectDetailsApiService.deleteDocument(docId);
      await fetchDocuments();
      return true;
    } catch {
      return false;
    }
  },
});
