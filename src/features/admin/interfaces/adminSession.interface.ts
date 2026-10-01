export interface AdminSessionTranscriptItem {
  id: string;
  role: string;
  content: string;
  created_at?: string | null;
}

export interface AdminSessionListItem {
  id: string;
  name: string;
  learning_goal: string;
  user_id: string;
  user_name: string | null;
  user_email: string;
  user_role: string;
  organization_id: string | null;
  organization_name: string | null;
  project_id: string | null;
  project_name: string | null;
  input_tokens: number;
  output_tokens: number;
  total_tokens: number;
  time_consumed_minutes: number;
  max_time_minutes: number;
  auto_ping_count: number;
  has_report: boolean;
  mastery_score: number | null;
  transcripts_count: number;
  is_flagged?: boolean;
  flag_reason?: string | null;
  flagged_at?: string | null;
  token_allowance_addon?: number;
  unbanned_at?: string | null;
  created_at?: string | null;
  last_resumed_at?: string | null;
}

export enum AdminSessionStatusFilter {
  ALL = 'all',
  ACTIVE = 'active',
  BLOCKED = 'blocked',
}

export interface AdminSessionListResponse {
  items: AdminSessionListItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  total_tokens_consumed: number;
  total_study_minutes: number;
  blocked_sessions_count?: number;
}

export interface AdminSessionDetailResponse {
  id: string;
  name: string;
  learning_goal: string;
  user_id: string;
  user_name: string | null;
  user_email: string;
  user_role: string;
  organization_id: string | null;
  organization_name: string | null;
  project_id: string | null;
  project_name: string | null;
  input_tokens: number;
  output_tokens: number;
  total_tokens: number;
  time_consumed_minutes: number;
  max_time_minutes: number;
  auto_ping_count: number;
  is_flagged?: boolean;
  flag_reason?: string | null;
  flagged_at?: string | null;
  token_allowance_addon?: number;
  unbanned_token_floor?: number;
  unbanned_at?: string | null;
  created_at?: string | null;
  last_resumed_at?: string | null;
  has_report: boolean;
  mastery_score: number | null;
  report_summary: string | null;
  report_feedback: string | null;
  transcripts_count: number;
  recent_transcripts: AdminSessionTranscriptItem[];
  board_notes_count: number;
}

export interface AdminSessionToggleFlagResponse {
  session_id: string;
  is_flagged: boolean;
  flag_reason?: string | null;
  flagged_at?: string | null;
  token_allowance_addon?: number;
  unbanned_at?: string | null;
  message?: string | null;
}

export interface AdminSessionListParams {
  search?: string;
  user_id?: string;
  org_id?: string;
  status?: AdminSessionStatusFilter;
  page?: number;
  page_size?: number;
}
