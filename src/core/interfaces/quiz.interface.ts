export enum QuizDifficulty {
  EASY = 'easy',
  MEDIUM = 'medium',
  HARD = 'hard',
  HARDCORE = 'hardcore',
}

export enum QuizDataSourceType {
  SESSIONS = 'sessions',
  DOCUMENTS = 'documents',
}

export interface QuizFilterConfig {
  difficulty: QuizDifficulty | string;
  curriculum: string;
  language: string;
  gradeLevel: string;
}

export interface QuizUploadedDoc {
  id: string;
  name: string;
  size: number;
  type: string;
  formattedSize: string;
  file: File;
  pageCount?: number;
}

export interface CreateQuizFormData {
  name: string;
  prompt: string;
  filters: QuizFilterConfig;
  selectedSessionIds: string[];
  uploadedDocuments: QuizUploadedDoc[];
}

export interface CreateQuizRequestPayload {
  projectId: string;
  name: string;
  prompt: string;
  difficulty: string;
  curriculum: string;
  language: string;
  gradeLevel: string;
  sessionIds: string[];
  documentIds?: string[];
}
