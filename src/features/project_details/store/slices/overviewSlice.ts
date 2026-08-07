import { StateCreator } from 'zustand';
import { OverviewSlice, ProjectDetailsState } from '../types';
import { TutorPersona, TutorLanguage, PriorKnowledgeLevel, TokenManagementLevel, AgentMode } from '@/core/interfaces/session.interface';
import { projectDetailsApiService } from '../../services/project_details_api.service';
import { showAlert } from '@/core/shared/alert';

export const createOverviewSlice: StateCreator<
  ProjectDetailsState,
  [],
  [],
  OverviewSlice
> = (set, get) => ({
  editedTutorPersona: TutorPersona.ENCOURAGING,
  editedAgentMode: AgentMode.NORMAL,
  editedLanguage: TutorLanguage.ENGLISH,
  editedPriorKnowledge: PriorKnowledgeLevel.NONE,
  editedTutorVoice: "MALE",
  editedMaxTokens: TokenManagementLevel.MEDIUM,
  editedPingTimeout: 30,
  editedSessionTimeout: 100,
  editedVadInterruption: true,
  setEditedTutorPersona: (p) => set({ editedTutorPersona: p }),
  setEditedAgentMode: (m) => set({ editedAgentMode: m }),
  setEditedLanguage: (l) => {
    const { availableVoices } = get();
    const langMap: Record<string, string> = {
      'ENGLISH': 'EN',
      'SPANISH': 'ES',
      'FRENCH': 'FR',
      'GERMAN': 'DE',
      'ARABIC': 'AR'
    };
    const langUpper = l.toUpperCase();
    const langCode = langMap[langUpper] || langUpper;
    const filtered = availableVoices.filter(v => v.language === langCode);
    const defaultVoice = filtered.length > 0 ? filtered[0].value : 'DEFAULT';
    set({ editedLanguage: l, editedTutorVoice: defaultVoice });
  },
  setEditedPriorKnowledge: (p) => set({ editedPriorKnowledge: p }),
  setEditedTutorVoice: (v) => set({ editedTutorVoice: v }),
  setEditedMaxTokens: (t) => set({ editedMaxTokens: t }),
  setEditedPingTimeout: (timeout) => set({ editedPingTimeout: timeout }),
  setEditedSessionTimeout: (timeout) => set({ editedSessionTimeout: timeout }),
  setEditedVadInterruption: (enabled) => set({ editedVadInterruption: enabled }),
  saveOverview: async () => {
    const { project, editedTutorPersona, editedAgentMode, editedLanguage, editedPriorKnowledge, editedTutorVoice, editedMaxTokens, editedPingTimeout, editedSessionTimeout, editedVadInterruption, updateProjectInState } = get();
    if (!project) return;
    set({ isSaving: true });
    try {
      const updated = await projectDetailsApiService.updateProject(project.id, {
        tutor_persona: editedTutorPersona,
        agent_mode: editedAgentMode,
        language: editedLanguage,
        prior_knowledge: editedPriorKnowledge,
        tutor_voice: editedTutorVoice,
        max_tokens_level: editedMaxTokens,
        ping_timeout_seconds: Math.max(30, Number(editedPingTimeout)),
        session_timeout_seconds: Math.max(100, Number(editedSessionTimeout)),
        vad_interruption: editedVadInterruption
      });
      updateProjectInState(updated);
      showAlert.success("Project configuration updated");
    } finally {
      set({ isSaving: false });
    }
  },
  cancelOverviewEdit: () => {
    const { project } = get();
    set({
      editedTutorPersona: project?.tutor_persona || TutorPersona.ENCOURAGING,
      editedAgentMode: project?.agent_mode || AgentMode.NORMAL,
      editedLanguage: project?.language || TutorLanguage.ENGLISH,
      editedPriorKnowledge: project?.prior_knowledge || PriorKnowledgeLevel.NONE,
      editedTutorVoice: project?.tutor_voice || "MALE",
      editedMaxTokens: project?.max_tokens_level || TokenManagementLevel.MEDIUM,
      editedPingTimeout: Math.max(30, project?.ping_timeout_seconds ?? 30),
      editedSessionTimeout: Math.max(100, project?.session_timeout_seconds ?? 100),
      editedVadInterruption: project?.vad_interruption ?? true
    });
  },
});
