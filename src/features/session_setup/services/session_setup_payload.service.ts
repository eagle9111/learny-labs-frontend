import { PriorKnowledgeLevel, TutorLanguage, TutorPersona } from '@/core/interfaces/session.interface';

export interface CreateSessionParams {
  name: string;
  learningGoal: string;
  documents: any[];
  priorKnowledge: PriorKnowledgeLevel;
  language: TutorLanguage;
  persona: TutorPersona;
  maxTimeMinutes: number;
}

export interface UpdateSessionParams {
  name: string;
  learningGoal: string;
  documents: any[];
}

export class SessionSetupPayloadService {
  public static buildCreatePayload(params: CreateSessionParams): Record<string, any> {
    return {
      name: params.name,
      learning_goal: params.learningGoal.trim() || null,
      document_ids: params.documents.map((doc) => doc.id),
      prior_knowledge: params.priorKnowledge,
      language: params.language,
      tutor_persona: params.persona,
      max_time_minutes: params.maxTimeMinutes,
    };
  }

  public static buildUpdatePayload(params: UpdateSessionParams): Record<string, any> {
    return {
      name: params.name,
      learning_goal: params.learningGoal.trim() || null,
      document_ids: params.documents.map((doc) => doc.id),
    };
  }
}
