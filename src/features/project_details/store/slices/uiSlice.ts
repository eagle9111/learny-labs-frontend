import { StateCreator } from 'zustand';
import { UiSlice, ProjectDetailsState } from '../types';

export const createUiSlice: StateCreator<
  ProjectDetailsState,
  [],
  [],
  UiSlice
> = (set) => ({
  selectedTranscriptSessionId: '',
  setSelectedTranscriptSessionId: (id) => set({ selectedTranscriptSessionId: id }),
  isDocsSidebarOpen: false,
  setIsDocsSidebarOpen: (isOpen) => set({ isDocsSidebarOpen: isOpen }),
});
