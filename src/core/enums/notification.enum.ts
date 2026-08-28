export enum NotificationType {
  LIMIT_INCREASE_REQUEST = 'limit_increase_request',
  SUPPORT_INQUIRY = 'support_inquiry',
  GENERAL = 'general',
}

export enum NotificationStatus {
  PENDING = 'pending',
  REPLIED = 'replied',
  RESOLVED = 'resolved',
  REJECTED = 'rejected',
}

export enum AdminNotificationStatusFilter {
  ALL = 'all',
  PENDING = 'pending',
  REPLIED = 'replied',
  RESOLVED = 'resolved',
  REJECTED = 'rejected',
}

export enum AdminNotificationTypeFilter {
  ALL = 'all',
  LIMIT_INCREASE_REQUEST = 'limit_increase_request',
  SUPPORT_INQUIRY = 'support_inquiry',
  GENERAL = 'general',
}
