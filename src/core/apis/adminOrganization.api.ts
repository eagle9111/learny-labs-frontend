import { getRequest, postRequest, patchRequest, putRequest, deleteRequest } from '@/core/apis/api_helpers';
import { adminTokenStorage } from './adminAuth.api';
import {
  AdminOrgListResponse,
  AdminOrgDetailResponse,
  AdminOrgListItem,
  AdminOrgStudentItem,
  AdminOrgStatusFilter,
  AdminOrgStudentUpdateRequest,
} from '@/features/admin/interfaces/admin.interface';

export interface GetAdminOrgsParams {
  search?: string;
  status?: AdminOrgStatusFilter;
  page?: number;
  page_size?: number;
}

export const adminOrganizationApi = {
  getOrganizations: async (params?: GetAdminOrgsParams): Promise<AdminOrgListResponse> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;

    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.status && params.status !== AdminOrgStatusFilter.ALL) {
      query.set('status', params.status);
    }
    if (params?.page) query.set('page', String(params.page));
    if (params?.page_size) query.set('page_size', String(params.page_size));

    const queryString = query.toString();
    const url = `/admin/organizations${queryString ? `?${queryString}` : ''}`;
    return await getRequest<AdminOrgListResponse>(url, config);
  },

  getOrganizationDetails: async (orgId: string): Promise<AdminOrgDetailResponse> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
    return await getRequest<AdminOrgDetailResponse>(`/admin/organizations/${orgId}`, config);
  },

  setOrganizationStatus: async (orgId: string, isActive: boolean): Promise<AdminOrgListItem> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
    return await patchRequest<AdminOrgListItem>(
      `/admin/organizations/${orgId}/status`,
      { is_active: isActive },
      config
    );
  },

  setOrganizationLimit: async (orgId: string, maxStudents: number): Promise<AdminOrgListItem> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
    return await patchRequest<AdminOrgListItem>(
      `/admin/organizations/${orgId}/limit`,
      { max_students: maxStudents },
      config
    );
  },

  approveOrganization: async (orgId: string): Promise<AdminOrgListItem> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
    return await postRequest<AdminOrgListItem>(`/admin/organizations/${orgId}/approve`, {}, config);
  },

  rejectOrganization: async (orgId: string, reason?: string): Promise<{ message: string; id: string }> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
    return await postRequest<{ message: string; id: string }>(
      `/admin/organizations/${orgId}/reject`,
      { reason },
      config
    );
  },

  updateStudent: async (
    orgId: string,
    studentId: string,
    data: AdminOrgStudentUpdateRequest
  ): Promise<AdminOrgStudentItem> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
    return await putRequest<AdminOrgStudentItem>(
      `/admin/organizations/${orgId}/students/${studentId}`,
      data,
      config
    );
  },

  deleteStudent: async (orgId: string, studentId: string): Promise<{ message: string; id: string }> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
    return await deleteRequest<{ message: string; id: string }>(
      `/admin/organizations/${orgId}/students/${studentId}`,
      config
    );
  },
};
