import { getRequest, postRequest, putRequest, patchRequest, deleteRequest } from './api_helpers';
import { OrgUserRole, OrgUserStatus } from '@/core/enums/org_user.enum';
import {
  OrgLimitIncreaseRequest,
} from '@/features/organization/interfaces/orgNotification.interface';

export interface OrgUserItem {
  id: string;
  email: string;
  full_name: string | null;
  pic: string | null;
  is_active: boolean;
  role: OrgUserRole;
  password?: string | null;
  total_sessions: number;
  total_study_minutes: number;
  projects_count: number;
  created_at: string | null;
}

export interface OrgUsersListResponse {
  users: OrgUserItem[];
  total_count: number;
  active_count: number;
  disabled_count: number;
  max_students: number;
  current_students_count: number;
}

export interface CreateOrgUserPayload {
  full_name: string;
  username: string;
  password: string;
  role?: OrgUserRole;
}

export interface UpdateOrgUserPayload {
  full_name?: string;
  role?: OrgUserRole;
  password?: string;
}

export interface ActivityTrendItem {
  date: string;
  sessions_count: number;
  study_minutes: number;
}

export interface TopicMetricItem {
  topic: string;
  student_count: number;
}

export interface OrgAnalyticsOverviewResponse {
  total_students: number;
  active_students: number;
  disabled_students: number;
  max_students: number;
  total_sessions: number;
  total_study_hours: number;
  average_quiz_accuracy: number;
  total_quizzes_taken: number;
  activity_trends: ActivityTrendItem[];
  top_mastered_topics: TopicMetricItem[];
  topics_needing_review: TopicMetricItem[];
}

export interface SessionHistoryItem {
  session_id: string;
  session_name: string;
  project_name: string | null;
  created_at: string;
  duration_minutes: number;
  quiz_score: string | null;
  topics_covered: string[];
  topics_mastered: string[];
}

export interface StudentDetailAnalyticsResponse {
  student: OrgUserItem;
  total_sessions: number;
  total_study_minutes: number;
  total_quizzes_taken: number;
  quiz_accuracy_percentage: number;
  topics_mastered: string[];
  topics_covered: string[];
  topics_for_review: string[];
  recent_sessions: SessionHistoryItem[];
  learning_style: string | null;
  preferred_pace: string | null;
  teaching_approach: string | null;
}

export const organizationApi = {
  getUsers: async (params?: {
    search?: string;
    status?: OrgUserStatus;
    role?: OrgUserRole;
    page?: number;
    limit?: number;
  }): Promise<OrgUsersListResponse> => {
    const queryParts: string[] = [];
    if (params?.search) queryParts.push(`search=${encodeURIComponent(params.search.trim())}`);
    if (params?.status && params.status !== OrgUserStatus.ALL) queryParts.push(`status=${params.status}`);
    if (params?.role) queryParts.push(`role=${params.role}`);
    if (params?.page) queryParts.push(`page=${params.page}`);
    if (params?.limit) queryParts.push(`limit=${params.limit}`);

    const queryString = queryParts.length ? `?${queryParts.join('&')}` : '';
    return getRequest<OrgUsersListResponse>(`/organization/users${queryString}`);
  },

  createUser: async (payload: CreateOrgUserPayload): Promise<OrgUserItem> => {
    return postRequest<OrgUserItem, CreateOrgUserPayload>('/organization/users', payload);
  },

  updateUser: async (userId: string, payload: UpdateOrgUserPayload): Promise<OrgUserItem> => {
    return putRequest<OrgUserItem, UpdateOrgUserPayload>(`/organization/users/${userId}`, payload);
  },

  toggleUserStatus: async (userId: string, isActive: boolean): Promise<OrgUserItem> => {
    return patchRequest<OrgUserItem, { is_active: boolean }>(`/organization/users/${userId}/status`, {
      is_active: isActive,
    });
  },

  deleteUser: async (userId: string): Promise<{ message: string }> => {
    return deleteRequest<{ message: string }>(`/organization/users/${userId}`);
  },

  getAnalyticsOverview: async (timeframeDays: number = 30): Promise<OrgAnalyticsOverviewResponse> => {
    return getRequest<OrgAnalyticsOverviewResponse>(
      `/organization/analytics/overview?timeframe_days=${timeframeDays}`
    );
  },

  getStudentAnalytics: async (studentId: string): Promise<StudentDetailAnalyticsResponse> => {
    return getRequest<StudentDetailAnalyticsResponse>(
      `/organization/analytics/students/${studentId}`
    );
  },

  requestLimitIncrease: async (payload: OrgLimitIncreaseRequest): Promise<{ id: string; message: string }> => {
    return postRequest<{ id: string; message: string }, OrgLimitIncreaseRequest>('/organization/limit-request', payload);
  },
};
