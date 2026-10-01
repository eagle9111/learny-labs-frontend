import { postRequest, getRequest } from '@/core/apis/api_helpers';
import { adminTokenStorage } from './adminAuth.api';
import {
  AdminSendEmailRequest,
  AdminSendEmailResponse,
  AdminEmailPreviewResponse,
} from '@/features/admin/interfaces/adminEmail.interface';

export const adminEmailApi = {
  sendEmail: async (payload: AdminSendEmailRequest): Promise<AdminSendEmailResponse> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
    return await postRequest<AdminSendEmailResponse>('/admin/emails/send', payload, config);
  },

  previewEmail: async (
    payload: AdminSendEmailRequest
  ): Promise<AdminEmailPreviewResponse> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
    return await postRequest<AdminEmailPreviewResponse>('/admin/emails/preview', payload, config);
  },

  lookupUser: async (
    email: string
  ): Promise<{ found: boolean; email: string; full_name: string | null; role?: string }> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
    return await getRequest<{ found: boolean; email: string; full_name: string | null; role?: string }>(
      `/admin/emails/lookup-user?email=${encodeURIComponent(email)}`,
      config
    );
  },
};
