import { getRequest, postRequest, patchRequest, deleteRequest } from '@/core/apis/api_helpers';
import {
  UserInboxResponse,
  OrgLimitIncreaseRequest,
} from '@/features/organization/interfaces/orgNotification.interface';

export const orgNotificationService = {
  fetchInbox: async (): Promise<UserInboxResponse> => {
    return await getRequest<UserInboxResponse>('/auth/notifications');
  },

  fetchUnreadCount: async (): Promise<{ unread_count: number }> => {
    return await getRequest<{ unread_count: number }>('/auth/notifications/unread-count');
  },

  markAsRead: async (notificationId: string): Promise<{ message: string }> => {
    return await patchRequest<{ message: string }>(`/auth/notifications/${notificationId}/read`);
  },

  markAllAsRead: async (): Promise<{ message: string }> => {
    return await postRequest<{ message: string }>('/auth/notifications/read-all');
  },

  deleteNotification: async (notificationId: string): Promise<{ message: string }> => {
    return await deleteRequest<{ message: string }>(`/auth/notifications/${notificationId}`);
  },

  requestLimitIncrease: async (payload: OrgLimitIncreaseRequest): Promise<unknown> => {
    return await postRequest('/organization/limit-request', payload);
  },
};
