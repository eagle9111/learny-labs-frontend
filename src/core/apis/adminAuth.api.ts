import { postRequest, getRequest } from '@/core/apis/api_helpers';
import {
  AdminLoginRequest,
  AdminLoginResponse,
  AdminUser,
} from '@/features/admin/interfaces/admin.interface';

import { adminTokenStorage } from '@/core/utils/tokenStorage';

export { adminTokenStorage };

export const adminAuthApi = {
  login: async (credentials: AdminLoginRequest): Promise<AdminLoginResponse> => {
    const res = await postRequest<AdminLoginResponse>('/admin/auth/login', credentials);
    if (res.access_token) {
      adminTokenStorage.set(res.access_token);
    }
    return res;
  },

  refresh: async (): Promise<AdminLoginResponse> => {
    const res = await postRequest<AdminLoginResponse>('/admin/auth/refresh', {});
    if (res?.access_token) {
      adminTokenStorage.set(res.access_token);
    }
    return res;
  },

  getCurrentAdmin: async (): Promise<AdminUser> => {
    const token = adminTokenStorage.get();
    const config = token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : undefined;
    return await getRequest<AdminUser>('/admin/auth/me', config);
  },

  logout: async (): Promise<{ message: string }> => {
    const token = adminTokenStorage.get();
    const config = token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : undefined;
    try {
      return await postRequest<{ message: string }>('/admin/auth/logout', {}, config);
    } finally {
      adminTokenStorage.remove();
    }
  },
};
