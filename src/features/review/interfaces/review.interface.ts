export interface AppReviewPayload {
  rating: number; // 1 to 5
  feedback_text?: string;
  session_id?: string;
}

export interface AppReviewResponse {
  id: string;
  user_id: string;
  rating: number;
  feedback_text?: string | null;
  session_id?: string | null;
  created_at: string;
  updated_at: string;
}

export interface AppReviewStatusResponse {
  has_reviewed: boolean;
  latest_rating?: number | null;
  reviewed_at?: string | null;
  review?: AppReviewResponse | null;
}

export const REVIEW_STORAGE_KEYS = {
  HIDE_REVIEW_PROMPT: 'learny_hide_review_prompt',
  LAST_PROMPT_TIMESTAMP: 'learny_last_review_prompt_at',
  PENDING_SESSION_REVIEW: 'learny_pending_session_review',
  HAS_REVIEWED: 'learny_has_reviewed',
} as const;

