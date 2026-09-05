import { NotificationType, NotificationStatus } from '@/core/enums/notification.enum';

export interface AdminNotificationItem {
  id: string;
  type: NotificationType;
  status: NotificationStatus;
  title: string;
  message: string;
  data?: Record<string, unknown> | null;
  sender_user_id?: string | null;
  organization_id?: string | null;
  admin_reply?: string | null;
  replied_at?: string | null;
  replied_by_admin_id?: string | null;
  is_read_by_admin: boolean;
  is_read_by_user: boolean;
  created_at: string;
  updated_at: string;
  sender_email?: string | null;
  sender_name?: string | null;
  org_name?: string | null;
  org_email_slug?: string | null;
  current_org_limit?: number | null;
  current_org_students_count?: number | null;
}

export interface AdminNotificationListResponse {
  items: AdminNotificationItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  unread_count: number;
  pending_limit_requests_count: number;
}

export interface AdminNotificationReplyRequest {
  reply: string;
  status?: NotificationStatus;
  update_org_limit?: number;
}

export interface AdminNotificationStatusUpdateRequest {
  status: NotificationStatus;
}

export interface AdminSendMessagePayload {
  title: string;
  message: string;
  recipient_email?: string | null;
  recipient_user_id?: string | null;
}

export interface AdminSentNotificationItem {
  id: string;
  title: string;
  message: string;
  is_broadcast: boolean;
  recipient_user_id?: string | null;
  recipient_email?: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminSentNotificationListResponse {
  items: AdminSentNotificationItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface AdminUpdateSentNotificationPayload {
  title: string;
  message: string;
}
