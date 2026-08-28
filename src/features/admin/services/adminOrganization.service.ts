import {
  adminOrganizationApi,
  GetAdminOrgsParams,
} from '@/core/apis/adminOrganization.api';
import {
  AdminOrgListResponse,
  AdminOrgDetailResponse,
  AdminOrgListItem,
  AdminOrgStudentItem,
  AdminOrgStudentUpdateRequest,
} from '@/features/admin/interfaces/admin.interface';

export const adminOrganizationService = {
  fetchOrganizations: async (params?: GetAdminOrgsParams): Promise<AdminOrgListResponse> => {
    return await adminOrganizationApi.getOrganizations(params);
  },

  fetchOrganizationDetails: async (orgId: string): Promise<AdminOrgDetailResponse> => {
    return await adminOrganizationApi.getOrganizationDetails(orgId);
  },

  toggleOrganizationStatus: async (
    orgId: string,
    isActive: boolean
  ): Promise<AdminOrgListItem> => {
    return await adminOrganizationApi.setOrganizationStatus(orgId, isActive);
  },

  updateOrganizationLimit: async (
    orgId: string,
    maxStudents: number
  ): Promise<AdminOrgListItem> => {
    return await adminOrganizationApi.setOrganizationLimit(orgId, maxStudents);
  },

  approveOrganization: async (orgId: string): Promise<AdminOrgListItem> => {
    return await adminOrganizationApi.approveOrganization(orgId);
  },

  rejectOrganization: async (
    orgId: string,
    reason?: string
  ): Promise<{ message: string; id: string }> => {
    return await adminOrganizationApi.rejectOrganization(orgId, reason);
  },

  updateStudent: async (
    orgId: string,
    studentId: string,
    data: AdminOrgStudentUpdateRequest
  ): Promise<AdminOrgStudentItem> => {
    return await adminOrganizationApi.updateStudent(orgId, studentId, data);
  },

  deleteStudent: async (
    orgId: string,
    studentId: string
  ): Promise<{ message: string; id: string }> => {
    return await adminOrganizationApi.deleteStudent(orgId, studentId);
  },
};
