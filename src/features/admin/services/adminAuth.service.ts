import { adminAuthApi } from '@/core/apis/adminAuth.api';
import {
  AdminLoginRequest,
  AdminLoginResponse,
  AdminUser,
} from '@/features/admin/interfaces/admin.interface';

export const adminAuthService = {
  login: async (credentials: AdminLoginRequest): Promise<AdminLoginResponse> => {
    return await adminAuthApi.login(credentials);
  },

  refresh: async (): Promise<AdminLoginResponse> => {
    return await adminAuthApi.refresh();
  },

  getCurrentAdmin: async (): Promise<AdminUser> => {
    return await adminAuthApi.getCurrentAdmin();
  },

  logout: async (): Promise<{ message: string }> => {
    return await adminAuthApi.logout();
  },
};
