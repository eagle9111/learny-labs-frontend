export enum AdminRole {
  SUPER_ADMIN = 'super_admin',
  ORG_OWNER = 'org_owner',
  STUDENT = 'student',
}

export enum AdminUserStatusFilter {
  ALL = 'all',
  ACTIVE = 'active',
  BLOCKED = 'blocked',
}

export enum AdminUserAccountTypeFilter {
  ALL = 'all',
  PERSONAL = 'personal',
  ORG_OWNER = 'org_owner',
  ORG_MEMBER = 'org_member',
  SUPER_ADMIN = 'super_admin',
}

export interface AdminUser {
  id: string;
  email: string;
  full_name: string | null;
  pic: string | null;
  role: AdminRole | string;
}

export interface AdminLoginRequest {
  email: string;
  password: string;
}

export interface AdminLoginResponse {
  message: string;
  user: AdminUser;
  access_token?: string;
  refresh_token?: string | null;
  token_type?: string;
}

export interface AdminKPIOverview {
  total_users: number;
  total_active_organizations: number;
  total_blocked_organizations: number;
  total_blocked_personal_users: number;
  total_sessions: number;
  total_mcq_generated: number;
  average_user_rating: number;
  total_reviews_count: number;
}

export interface AdminUserListItem {
  id: string;
  email: string;
  full_name: string | null;
  pic: string | null;
  role: AdminRole | string;
  is_active: boolean;
  organization_id: string | null;
  organization_name: string | null;
  is_org_owner: boolean;
  owned_organization_name: string | null;
  sessions_count: number;
  quizzes_count: number;
  daily_tokens_consumed_today?: number;
  total_tokens_consumed?: number;
}

export interface AdminUserListResponse {
  items: AdminUserListItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface AdminUserDetails {
  id: string;
  email: string;
  full_name: string | null;
  pic: string | null;
  role: AdminRole | string;
  is_active: boolean;
  organization_id: string | null;
  organization_name: string | null;
  is_org_owner: boolean;
  owned_organization_id: string | null;
  owned_organization_name: string | null;
  owned_organization_verified: boolean | null;
  sessions_count: number;
  projects_count: number;
  quizzes_count: number;
  daily_tokens_consumed_today: number;
  total_tokens_consumed: number;
  learning_style: string | null;
  preferred_pace: string | null;
  teaching_approach: string | null;
  providers: string[];
}

export interface AdminUserUpdateRequest {
  full_name?: string | null;
  role?: AdminRole | string;
  is_active?: boolean;
  organization_id?: string | null;
}

export enum AdminOrgStatusFilter {
  ALL = 'all',
  ACTIVE = 'active',
  NOT_ACTIVATED = 'not_activated',
}

export interface AdminOrgStudentItem {
  id: string;
  full_name: string | null;
  email: string;
  is_active: boolean;
  sessions_count: number;
  total_study_minutes: number;
  created_at?: string | null;
}

export interface AdminOrgListItem {
  id: string;
  user_id: string;
  org_name: string;
  org_email_slug: string;
  verification_email: string;
  logo_url: string | null;
  website_url: string | null;
  is_verified: boolean;
  is_rejected?: boolean;
  rejection_reason?: string | null;
  rejected_at?: string | null;
  is_active: boolean;
  max_students: number;
  students_count: number;
  owner_name: string | null;
  owner_email: string;
  created_at?: string | null;
}

export interface AdminOrgListResponse {
  items: AdminOrgListItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  active_count?: number;
  not_activated_count?: number;
  pending_count?: number;
  rejected_count?: number;
}

export interface AdminOrgDetailResponse extends AdminOrgListItem {
  students: AdminOrgStudentItem[];
}

export interface AdminOrgStatusUpdateRequest {
  is_active: boolean;
}

export interface AdminOrgLimitUpdateRequest {
  max_students: number;
}

export interface AdminOrgRejectRequest {
  reason?: string;
}

export interface AdminOrgStudentUpdateRequest {
  full_name?: string;
  is_active?: boolean;
}

export enum AdminReviewRatingFilter {
  ALL = 'all',
  FIVE_STARS = '5',
  FOUR_STARS = '4',
  THREE_STARS = '3',
  TWO_STARS = '2',
  ONE_STAR = '1',
}

export enum AdminReviewSortBy {
  NEWEST = 'newest',
  OLDEST = 'oldest',
  RATING_HIGH = 'rating_high',
  RATING_LOW = 'rating_low',
}

export interface AdminReviewItem {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  user_pic: string | null;
  rating: number;
  feedback_text: string | null;
  session_id: string | null;
  session_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminReviewListResponse {
  items: AdminReviewItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  average_rating: number;
  rating_breakdown: Record<number, number>;
}
