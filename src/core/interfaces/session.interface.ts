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

export interface ProjectDocument {
  id: string;
  project_id?: string;
  filename: string;
  file_path: string;
  size_bytes: number;
}

export interface Project {
  id: string;
  user_id: string;
  name: string;
  prior_knowledge: PriorKnowledgeLevel;
  language: TutorLanguage;
  tutor_persona?: TutorPersona;
  
  subject?: string;
  grade_level?: string;
  curriculum?: string;
  tutor_voice?: string;

  ping_timeout_seconds: number;
  session_timeout_seconds: number;
  vad_interruption?: boolean;

  created_at: string;
  updated_at: string;
  sessions: Session[];
}

export interface Session {
  id: string;
  project_id?: string;
  user_id: string;
  name: string;
  max_time_minutes: number;
  time_consumed_minutes: number;
  learning_goal: string;
  is_flagged?: boolean;
  created_at: string;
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

export enum TranscriptSenderFilter {
  BOTH = 'both',
  ONLY_ME = 'only_me',
  ONLY_AI = 'only_ai',
}

export enum TranscriptTimeSort {
  NEWEST = 'newest',
  OLDEST = 'oldest',
}

export enum TranscriptTimeFilter {
  ALL_TIME = 'all_time',
  TODAY = 'today',
  YESTERDAY = 'yesterday',
  LAST_7_DAYS = 'last_7_days',
}

export interface PaginatedTranscriptsResponse {
  items: SessionTranscript[];
  total: number;
  page: number;
  page_size: number;
}

export enum DiagramContentType {
  JSON_TABLE = 'json_table',
  JSON_CHART = 'json_chart',
  MERMAID_DIAGRAM = 'mermaid_diagram',
  GRAPH = 'graph',
  DIAGRAM = 'diagram',
  DRAWING = 'drawing',
  SIMULATION = 'simulation',
}

export enum MediaItemStatus {
  SUCCESS = 'success',
  WORKING = 'working',
  FAILED = 'failed',
  ERROR = 'error',
}

export interface SessionImage {
  id: string;
  session_id: string;
  title: string;
  image_url: string;
  status?: MediaItemStatus;
  created_at: string;
}

export interface SessionDiagram {
  id: string;
  session_id: string;
  content_type: DiagramContentType;
  content: string;
  status?: MediaItemStatus;
  created_at: string;
}

export interface SessionSimulation {
  id: string;
  session_id: string;
  content_type: string;
  content: string;
  status?: MediaItemStatus;
  created_at: string;
}

export interface PaginatedSessionImagesResponse {
  items: SessionImage[];
  total: number;
  page: number;
  page_size: number;
  has_more: boolean;
}

export interface PaginatedSessionDiagramsResponse {
  items: SessionDiagram[];
  total: number;
  page: number;
  page_size: number;
  has_more: boolean;
}

export interface PaginatedSessionSimulationsResponse {
  items: SessionSimulation[];
  total: number;
  page: number;
  page_size: number;
  has_more: boolean;
}

export interface ActiveBoardItemResponse {
  id?: string;
  content: string;
  content_type?: string;
  priority?: string;
  title?: string;
  description?: string;
  width?: string;
  height?: string;
}

