import { adminSessionApi } from '@/core/apis/adminSession.api';
import {
  AdminSessionListResponse,
  AdminSessionDetailResponse,
  AdminSessionListParams,
} from '../interfaces/adminSession.interface';

export const adminSessionService = {
  fetchSessions: async (params?: AdminSessionListParams): Promise<AdminSessionListResponse> => {
    return await adminSessionApi.getSessions(params);
  },

  fetchSessionDetails: async (sessionId: string): Promise<AdminSessionDetailResponse> => {
    return await adminSessionApi.getSessionDetails(sessionId);
  },
};
