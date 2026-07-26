export enum PriorKnowledgeLevel {
  NONE = 'none',
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
}

export enum TutorLanguage {
  ENGLISH = 'english',
  SPANISH = 'spanish',
  FRENCH = 'french',
  GERMAN = 'german',
  ARABIC = 'arabic',
}

export enum TutorPersona {
  ENCOURAGING = 'encouraging',
  STRICT = 'strict',
  SOCRATIC = 'socratic',
}

export interface SessionDocument {
  id: string;
  session_id: string;
  filename: string;
  file_path: string;
  size_bytes: number;
}

export interface QuestionAnalyzer {
  id?: string;
  session_id?: string;
  subject?: string;
  grade_level?: string;
  curriculum?: string;
  learning_objectives?: string;
  is_determined?: boolean;
}

export interface Session {
  id: string;
  user_id: string;
  name: string;
  prior_knowledge: PriorKnowledgeLevel;
  language: TutorLanguage;
  language_code?: string;
  learning_goal?: string;
  tutor_persona?: TutorPersona;
  max_time_minutes: number;
  time_consumed_minutes: number;
  created_at: string;
  documents: SessionDocument[];
  question_analyzer?: QuestionAnalyzer;
  transcripts?: SessionTranscript[];
}

export interface SessionTranscript {
  id: string;
  session_id: string;
  sender: 'user' | 'ai';
  text: string;
  created_at: string;
}

export interface SessionBoardNote {
  id: string;
  session_id: string;
  note_index: number;
  content: string;
  created_at: string;
}
