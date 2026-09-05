import {
  adminNotificationApi,
  GetAdminNotificationsParams,
} from '@/core/apis/adminNotification.api';
import {
  AdminNotificationItem,
  AdminNotificationListResponse,
  AdminNotificationReplyRequest,
  AdminSendMessagePayload,
  AdminSentNotificationItem,
  AdminSentNotificationListResponse,
  AdminUpdateSentNotificationPayload,
} from '@/features/admin/interfaces/adminNotification.interface';
import { NotificationStatus } from '@/core/enums/notification.enum';

export const adminNotificationService = {
  fetchNotifications: async (
    params?: GetAdminNotificationsParams
  ): Promise<AdminNotificationListResponse> => {
    return await adminNotificationApi.getNotifications(params);
  },

  fetchNotificationDetails: async (
    notificationId: string
  ): Promise<AdminNotificationItem> => {
    return await adminNotificationApi.getNotificationDetails(notificationId);
  },

  replyNotification: async (
    notificationId: string,
    data: AdminNotificationReplyRequest
  ): Promise<AdminNotificationItem> => {
    return await adminNotificationApi.replyToNotification(notificationId, data);
  },

  updateStatus: async (
    notificationId: string,
    status: NotificationStatus
  ): Promise<AdminNotificationItem> => {
    return await adminNotificationApi.setNotificationStatus(notificationId, status);
  },

  deleteNotification: async (
    notificationId: string
  ): Promise<{ message: string }> => {
    return await adminNotificationApi.deleteNotification(notificationId);
  },

  sendMessage: async (
    data: AdminSendMessagePayload
  ): Promise<{ message: string; notification_id: string }> => {
    return await adminNotificationApi.sendMessage(data);
  },

  fetchSentNotifications: async (params?: {
    search?: string;
    page?: number;
    page_size?: number;
  }): Promise<AdminSentNotificationListResponse> => {
    return await adminNotificationApi.getSentNotifications(params);
  },

  updateSentNotification: async (
    notificationId: string,
    data: AdminUpdateSentNotificationPayload
  ): Promise<AdminSentNotificationItem> => {
    return await adminNotificationApi.updateSentNotification(notificationId, data);
  },
};
