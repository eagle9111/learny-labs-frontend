import { getRequest, postRequest, patchRequest, deleteRequest } from '@/core/apis/api_helpers';
import { adminTokenStorage } from './adminAuth.api';
import {
  AdminNotificationItem,
  AdminNotificationListResponse,
  AdminNotificationReplyRequest,
  AdminSendMessagePayload,
  AdminSentNotificationItem,
  AdminSentNotificationListResponse,
  AdminUpdateSentNotificationPayload,
} from '@/features/admin/interfaces/adminNotification.interface';
import {
  AdminNotificationStatusFilter,
  AdminNotificationTypeFilter,
  NotificationStatus,
} from '@/core/enums/notification.enum';

export interface GetAdminNotificationsParams {
  search?: string;
  status?: AdminNotificationStatusFilter;
  type?: AdminNotificationTypeFilter;
  page?: number;
  page_size?: number;
}

export const adminNotificationApi = {
  getNotifications: async (
    params?: GetAdminNotificationsParams
  ): Promise<AdminNotificationListResponse> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;

    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.status && params.status !== AdminNotificationStatusFilter.ALL) {
      query.set('status', params.status);
    }
    if (params?.type && params.type !== AdminNotificationTypeFilter.ALL) {
      query.set('type', params.type);
    }
    if (params?.page) query.set('page', String(params.page));
    if (params?.page_size) query.set('page_size', String(params.page_size));

    const queryString = query.toString();
    const url = `/admin/notifications${queryString ? `?${queryString}` : ''}`;
    return await getRequest<AdminNotificationListResponse>(url, config);
  },

  getNotificationDetails: async (notificationId: string): Promise<AdminNotificationItem> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
    return await getRequest<AdminNotificationItem>(`/admin/notifications/${notificationId}`, config);
  },

  replyToNotification: async (
    notificationId: string,
    data: AdminNotificationReplyRequest
  ): Promise<AdminNotificationItem> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
    return await postRequest<AdminNotificationItem>(
      `/admin/notifications/${notificationId}/reply`,
      data,
      config
    );
  },

  setNotificationStatus: async (
    notificationId: string,
    status: NotificationStatus
  ): Promise<AdminNotificationItem> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
    return await patchRequest<AdminNotificationItem>(
      `/admin/notifications/${notificationId}/status`,
      { status },
      config
    );
  },

  deleteNotification: async (notificationId: string): Promise<{ message: string }> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
    return await deleteRequest<{ message: string }>(
      `/admin/notifications/${notificationId}`,
      undefined,
      config
    );
  },

  sendMessage: async (
    data: AdminSendMessagePayload
  ): Promise<{ message: string; notification_id: string }> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
    return await postRequest<{ message: string; notification_id: string }>(
      '/admin/notifications/send',
      data,
      config
    );
  },

  getSentNotifications: async (params?: {
    search?: string;
    page?: number;
    page_size?: number;
  }): Promise<AdminSentNotificationListResponse> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;

    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.page) query.set('page', String(params.page));
    if (params?.page_size) query.set('page_size', String(params.page_size));

    const queryString = query.toString();
    const url = `/admin/notifications/sent${queryString ? `?${queryString}` : ''}`;
    return await getRequest<AdminSentNotificationListResponse>(url, config);
  },

  updateSentNotification: async (
    notificationId: string,
    data: AdminUpdateSentNotificationPayload
  ): Promise<AdminSentNotificationItem> => {
    const token = adminTokenStorage.get();
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
    return await patchRequest<AdminSentNotificationItem>(
      `/admin/notifications/sent/${notificationId}`,
      data,
      config
    );
  },
};
