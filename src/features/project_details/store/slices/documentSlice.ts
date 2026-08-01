import { StateCreator } from 'zustand';
import { DocumentSlice, ProjectDetailsState } from '../types';
import { projectDetailsApiService } from '../../services/project_details_api.service';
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
  addDocument: (doc) => {
    set((state) => ({ documents: [...state.documents, doc] }));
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
