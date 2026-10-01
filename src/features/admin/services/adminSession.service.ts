import { adminSessionApi } from '@/core/apis/adminSession.api';
import {
  AdminSessionListResponse,
  AdminSessionDetailResponse,
  AdminSessionListParams,
  AdminSessionToggleFlagResponse,
} from '../interfaces/adminSession.interface';

export const adminSessionService = {
  fetchSessions: async (params?: AdminSessionListParams): Promise<AdminSessionListResponse> => {
    return await adminSessionApi.getSessions(params);
  },

  fetchSessionDetails: async (sessionId: string): Promise<AdminSessionDetailResponse> => {
    return await adminSessionApi.getSessionDetails(sessionId);
  },

  toggleSessionFlag: async (
    sessionId: string,
    reason?: string,
    addonTokens?: number
  ): Promise<AdminSessionToggleFlagResponse> => {
    return await adminSessionApi.toggleSessionFlag(sessionId, reason, addonTokens);
  },

  unflagSession: async (sessionId: string): Promise<{ status: string; session_id: string }> => {
    return await adminSessionApi.unflagSession(sessionId);
  },
};

