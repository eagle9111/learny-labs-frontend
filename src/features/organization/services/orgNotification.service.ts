import { getRequest, postRequest, deleteRequest } from '@/core/apis/api_helpers';
import {
  UserInboxResponse,
  OrgLimitIncreaseRequest,
} from '@/features/organization/interfaces/orgNotification.interface';

export const orgNotificationService = {
  fetchInbox: async (): Promise<UserInboxResponse> => {
    return await getRequest<UserInboxResponse>('/auth/notifications');
  },

  deleteNotification: async (notificationId: string): Promise<{ message: string }> => {
    return await deleteRequest<{ message: string }>(`/auth/notifications/${notificationId}`);
  },

  requestLimitIncrease: async (payload: OrgLimitIncreaseRequest): Promise<unknown> => {
    return await postRequest('/organization/limit-request', payload);
  },
};
