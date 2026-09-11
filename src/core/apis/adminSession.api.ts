import { getRequest, patchRequest } from '@/core/apis/api_helpers';
import { adminTokenStorage } from './adminAuth.api';
import {
  AdminSessionListResponse,
  AdminSessionDetailResponse,
  AdminSessionListParams,
  AdminSessionToggleFlagResponse,
} from '@/features/admin/interfaces/adminSession.interface';

export const adminSessionApi = {
  getSessions: async (params?: AdminSessionListParams): Promise<AdminSessionListResponse> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;

    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.user_id) query.set('user_id', params.user_id);
    if (params?.org_id) query.set('org_id', params.org_id);
    if (params?.status) query.set('status', params.status);
    if (params?.page) query.set('page', String(params.page));
    if (params?.page_size) query.set('page_size', String(params.page_size));

    const queryString = query.toString();
    const url = `/admin/sessions${queryString ? `?${queryString}` : ''}`;
    return await getRequest<AdminSessionListResponse>(url, config);
  },

  getSessionDetails: async (sessionId: string): Promise<AdminSessionDetailResponse> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
    return await getRequest<AdminSessionDetailResponse>(`/admin/sessions/${sessionId}`, config);
  },

  toggleSessionFlag: async (
    sessionId: string,
    reason?: string
  ): Promise<AdminSessionToggleFlagResponse> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
    return await patchRequest<AdminSessionToggleFlagResponse, { reason?: string }>(
      `/admin/sessions/${sessionId}/toggle-flag`,
      reason ? { reason } : {},
      config
    );
  },
};
