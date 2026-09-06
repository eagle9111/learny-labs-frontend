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
  fetchDocuments: async (projectId?: string) => {
    const targetId = projectId || get().project?.id;
    if (!targetId) return false;
    try {
      const docs = await projectDetailsApiService.fetchProjectDocuments(targetId);
      set({ documents: Array.isArray(docs) ? docs : [] });
      return true;
    } catch {
      return false;
    }
  },
  addDocument: (doc) => {
    if (!doc) return;
    set((state) => {
      const exists = state.documents.some((d) => d.id === doc.id);
      if (exists) return state;
      return { documents: [...state.documents, doc] };
    });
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
