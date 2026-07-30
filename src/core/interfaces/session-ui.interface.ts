import { PriorKnowledgeLevel, TutorLanguage, TutorPersona } from './session.interface';

export interface SessionBasicInfoProps {
  name: string;
  learningGoal: string;
  setName: (val: string) => void;
  setLearningGoal: (val: string) => void;
  disableLearningGoal?: boolean;
}

export interface SessionOptionItem {
  value: string;
  label: string;
  code?: string;
}

export type SessionOptionValue = string | SessionOptionItem;

export interface SessionPreferencesProps {
  priorKnowledge: PriorKnowledgeLevel;
  language: TutorLanguage;
  persona: TutorPersona;
  subject: string;
  gradeLevel: string;
  curriculum: string;
  learningObjectives: string;
  setPriorKnowledge: (val: PriorKnowledgeLevel) => void;
  setLanguage: (val: TutorLanguage) => void;
  setPersona: (val: TutorPersona) => void;
  setSubject: (val: string) => void;
  setGradeLevel: (val: string) => void;
  setCurriculum: (val: string) => void;
  setLearningObjectives: (val: string) => void;
  options?: SessionOptions;
  disabled?: boolean;
}

export interface SessionFileDropzoneProps {
  documents: any[];
  addDocument: (doc: any) => void;
  removeDocument: (index: number) => void;
  sessionId?: string;
  projectId?: string;
}

export interface SessionOptions {
  prior_knowledge: SessionOptionValue[];
  languages: SessionOptionValue[];
  personas: SessionOptionValue[];
  subjects?: SessionOptionValue[];
  grade_levels?: SessionOptionValue[];
  curriculums?: SessionOptionValue[];
}