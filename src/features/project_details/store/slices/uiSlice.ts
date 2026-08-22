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
  isQuizModalOpen: false,
  setIsQuizModalOpen: (isOpen) => set({ isQuizModalOpen: isOpen }),
  isHardcoreModalOpen: false,
  setIsHardcoreModalOpen: (isOpen) => set({ isHardcoreModalOpen: isOpen }),
  isAnyQuizGenerating: false,
  setIsAnyQuizGenerating: (isGenerating) => set({ isAnyQuizGenerating: isGenerating }),
  quizRefreshTrigger: 0,
  triggerQuizRefresh: () => set((state) => ({ quizRefreshTrigger: state.quizRefreshTrigger + 1 })),
});

