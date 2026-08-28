import { getRequest, patchRequest, putRequest, deleteRequest } from '@/core/apis/api_helpers';
import { adminTokenStorage } from './adminAuth.api';
import {
  AdminUserListResponse,
  AdminUserDetails,
  AdminUserListItem,
  AdminUserStatusFilter,
  AdminUserAccountTypeFilter,
  AdminUserUpdateRequest,
} from '@/features/admin/interfaces/admin.interface';

export interface GetAdminUsersParams {
  search?: string;
  status?: AdminUserStatusFilter;
  account_type?: AdminUserAccountTypeFilter;
  page?: number;
  page_size?: number;
}

export const adminUserApi = {
  getUsers: async (params?: GetAdminUsersParams): Promise<AdminUserListResponse> => {
    const token = adminTokenStorage.get();
    const config = token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : undefined;

    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.status && params.status !== AdminUserStatusFilter.ALL) {
      query.set('status', params.status);
    }
    if (params?.account_type && params.account_type !== AdminUserAccountTypeFilter.ALL) {
      query.set('account_type', params.account_type);
    }
    if (params?.page) query.set('page', String(params.page));
    if (params?.page_size) query.set('page_size', String(params.page_size));

    const queryString = query.toString();
    const url = `/admin/users${queryString ? `?${queryString}` : ''}`;
    return await getRequest<AdminUserListResponse>(url, config);
  },

  getUserDetails: async (userId: string): Promise<AdminUserDetails> => {
    const token = adminTokenStorage.get();
    const config = token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : undefined;
    return await getRequest<AdminUserDetails>(`/admin/users/${userId}`, config);
  },

  setUserStatus: async (userId: string, isActive: boolean): Promise<AdminUserListItem> => {
    const token = adminTokenStorage.get();
    const config = token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : undefined;
    return await patchRequest<AdminUserListItem>(
      `/admin/users/${userId}/status`,
      { is_active: isActive },
      config
    );
  },

  updateUser: async (
    userId: string,
    data: AdminUserUpdateRequest
  ): Promise<AdminUserListItem> => {
    const token = adminTokenStorage.get();
    const config = token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : undefined;
    return await putRequest<AdminUserListItem>(`/admin/users/${userId}`, data, config);
  },

  deleteUser: async (userId: string): Promise<{ message: string; id: string }> => {
    const token = adminTokenStorage.get();
    const config = token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : undefined;
    return await deleteRequest<{ message: string; id: string }>(`/admin/users/${userId}`, config);
  },
};
