import { adminUserApi, GetAdminUsersParams } from '@/core/apis/adminUser.api';
import {
  AdminUserListResponse,
  AdminUserDetails,
  AdminUserListItem,
  AdminUserUpdateRequest,
} from '../interfaces/admin.interface';

export const adminUserService = {
  getUsers: async (params?: GetAdminUsersParams): Promise<AdminUserListResponse> => {
    return await adminUserApi.getUsers(params);
  },

  getUserDetails: async (userId: string): Promise<AdminUserDetails> => {
    return await adminUserApi.getUserDetails(userId);
  },

  setUserStatus: async (userId: string, isActive: boolean): Promise<AdminUserListItem> => {
    return await adminUserApi.setUserStatus(userId, isActive);
  },

  updateUser: async (
    userId: string,
    data: AdminUserUpdateRequest
  ): Promise<AdminUserListItem> => {
    return await adminUserApi.updateUser(userId, data);
  },

  deleteUser: async (userId: string): Promise<{ message: string; id: string }> => {
    return await adminUserApi.deleteUser(userId);
  },
};
