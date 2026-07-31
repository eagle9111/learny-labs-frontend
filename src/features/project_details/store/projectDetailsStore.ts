import { create } from 'zustand';
import { ProjectDetailsState } from './types';
import { createCoreSlice } from './slices/coreSlice';
import { createUiSlice } from './slices/uiSlice';
import { createTitleSlice } from './slices/titleSlice';
import { createOverviewSlice } from './slices/overviewSlice';
import { createAnalyzerSlice } from './slices/analyzerSlice';
import { createDocumentSlice } from './slices/documentSlice';
import { createSessionSlice } from './slices/sessionSlice';

export const useProjectDetailsStore = create<ProjectDetailsState>((...a) => ({
  ...createCoreSlice(...a),
  ...createUiSlice(...a),
  ...createTitleSlice(...a),
  ...createOverviewSlice(...a),
  ...createAnalyzerSlice(...a),
  ...createDocumentSlice(...a),
  ...createSessionSlice(...a),
}));
