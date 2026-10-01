import { getRequest, patchRequest } from '@/core/apis/api_helpers';
import { adminTokenStorage } from './adminAuth.api';
import {
  AdminSessionListResponse,
  AdminSessionDetailResponse,
  AdminSessionListParams,
  AdminSessionToggleFlagResponse,
} from '@/features/admin/interfaces/adminSession.interface';
import {
  AdminSessionEconomicsParams,
  AdminSessionEconomicsResponse,
} from '@/features/admin/interfaces/adminEconomics.interface';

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

  getSessionEconomics: async (
    params: AdminSessionEconomicsParams
  ): Promise<AdminSessionEconomicsResponse> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;

    const query = new URLSearchParams();
    query.set('input_cost_per_m', String(params.input_cost_per_m));
    query.set('output_cost_per_m', String(params.output_cost_per_m));
    query.set('full_hour_session_cost', String(params.full_hour_session_cost));
    if (params.search) query.set('search', params.search);
    if (params.page) query.set('page', String(params.page));
    if (params.page_size) query.set('page_size', String(params.page_size));

    const queryString = query.toString();
    const url = `/admin/sessions/economics?${queryString}`;
    return await getRequest<AdminSessionEconomicsResponse>(url, config);
  },

  getSessionDetails: async (sessionId: string): Promise<AdminSessionDetailResponse> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
    return await getRequest<AdminSessionDetailResponse>(`/admin/sessions/${sessionId}`, config);
  },

  toggleSessionFlag: async (
    sessionId: string,
    reason?: string,
    addonTokens?: number
  ): Promise<AdminSessionToggleFlagResponse> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
    return await patchRequest<AdminSessionToggleFlagResponse, { reason?: string; addon_tokens?: number }>(
      `/admin/sessions/${sessionId}/toggle-flag`,
      {
        ...(reason ? { reason } : {}),
        ...(addonTokens !== undefined ? { addon_tokens: addonTokens } : {}),
      },
      config
    );
  },

  unflagSession: async (sessionId: string): Promise<{ status: string; session_id: string }> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
    return await patchRequest<{ status: string; session_id: string }, Record<string, never>>(
      `/admin/sessions/${sessionId}/unflag`,
      {},
      config
    );
  },
};
