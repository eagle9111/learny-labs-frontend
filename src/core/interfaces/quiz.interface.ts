export enum QuizDifficulty {
  EASY = 'easy',
  MEDIUM = 'medium',
  HARD = 'hard',
  HARDCORE = 'hardcore',
}

export enum QuizStatus {
  PENDING = 'pending',
  GENERATING = 'generating',
  READY = 'ready',
  FAILED = 'failed',
}

export enum QuizGeneratingStage {
  GENERATING = 'generating',
  HERE_WE_GO = 'here_we_go',
  LITTLE_REMAIN = 'little_remain',
  ALMOST_READY = 'almost_ready',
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
  maxQuestions: number;
  prompt: string;
  filters: QuizFilterConfig;
  selectedSessionIds: string[];
  uploadedDocuments: QuizUploadedDoc[];
}

export interface CreateQuizRequestPayload {
  name: string;
  prompt: string;
  max_questions: number;
  difficulty: QuizDifficulty | string;
  curriculum?: string | null;
  language?: string | null;
  grade_level?: string | null;
  session_id?: string | null;
  document_ids?: string[] | null;
}

export interface QuizOption {
  id: string;
  text: string;
}

export interface QuizSummary {
  id: string;
  project_id?: string | null;
  title: string;
  prompt: string;
  difficulty: QuizDifficulty;
  curriculum?: string | null;
  language?: string | null;
  grade_level?: string | null;
  max_questions: number;
  total_questions: number;
  estimated_total_seconds?: number | null;
  status: QuizStatus;
  is_completed?: boolean;
  has_completed_once?: boolean;
  score?: number | null;
  percentage?: number | null;
  context_session_id?: string | null;
  created_at: string;
  updated_at: string;
}

export interface QuizStudentQuestion {
  id: string;
  quiz_id: string;
  question_order: number;
  question_text: string;
  options: QuizOption[];
  difficulty?: string | null;
  topic?: string | null;
  estimated_seconds?: number;
}

export interface QuizQuestionDetail {
  id: string;
  quiz_id: string;
  question_order: number;
  question_text: string;
  options: QuizOption[];
  correct_option_id: string;
  explanation: string;
  difficulty?: string | null;
  topic?: string | null;
  estimated_seconds?: number;
}

export interface QuizDetailsResponse {
  id: string;
  project_id?: string | null;
  title: string;
  prompt: string;
  difficulty: QuizDifficulty;
  curriculum?: string | null;
  language?: string | null;
  grade_level?: string | null;
  max_questions: number;
  total_questions: number;
  estimated_total_seconds?: number | null;
  status: QuizStatus;
  is_completed?: boolean;
  has_completed_once?: boolean;
  score?: number | null;
  percentage?: number | null;
  context_session_id?: string | null;
  error_message?: string | null;
  questions: QuizQuestionDetail[];
  created_at: string;
  updated_at: string;
}

export interface QuizTakeResponse {
  id: string;
  project_id?: string | null;
  title: string;
  prompt: string;
  difficulty: QuizDifficulty;
  curriculum?: string | null;
  language?: string | null;
  grade_level?: string | null;
  max_questions: number;
  total_questions: number;
  estimated_total_seconds?: number | null;
  status: QuizStatus;
  is_completed?: boolean;
  has_completed_once?: boolean;
  score?: number | null;
  percentage?: number | null;
  saved_answers?: Record<string, string>;
  seconds_elapsed?: number;
  questions: QuizStudentQuestion[];
  submission_result?: QuizSubmissionResult | null;
}

export interface SaveQuizProgressPayload {
  answers: Record<string, string>;
  seconds_elapsed?: number;
  reset_completion?: boolean;
}

export interface QuizSubmitRequest {
  answers: Record<string, string>;
  seconds_elapsed?: number;
}

export interface QuestionGradingResult {
  question_id: string;
  question_order: number;
  question_text: string;
  options: QuizOption[];
  selected_option_id: string | null;
  correct_option_id: string;
  is_correct: boolean;
  explanation: string;
  topic?: string | null;
  estimated_seconds?: number;
}

export interface QuizSubmissionResult {
  quiz_id: string;
  score: number;
  total_questions: number;
  percentage: number;
  results: QuestionGradingResult[];
}


