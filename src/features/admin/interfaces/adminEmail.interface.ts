export enum AdminEmailBadgeType {
  ANNOUNCEMENT = 'announcement',
  REWARD = 'reward',
  SECURITY = 'security',
  INFO = 'info',
}

export enum AdminSenderEmail {
  NOREPLY = 'noreply@learny-labs.com',
  HELP = 'help@learny-labs.com',
  SALES = 'sales@learny-labs.com',
}

export interface AdminSendEmailRequest {
  recipient_email: string;
  subject: string;
  headline?: string;
  greeting?: string;
  badge_text?: string;
  badge_type?: AdminEmailBadgeType;
  body: string;
  cta_text?: string;
  cta_url?: string;
  sign_off?: string;
  sender_name?: string;
  sender_address?: AdminSenderEmail;
  include_unsubscribe?: boolean;
}

export interface AdminSendEmailResponse {
  success: boolean;
  delivered_count: number;
  recipients: string[];
  message: string;
}

export interface AdminEmailPreviewResponse {
  html: string;
}

export interface EmailPresetItem {
  id: string;
  label: string;
  snippet: string;
  description?: string;
}

export interface EmailCtaPresetItem {
  id: string;
  label: string;
  cta_text: string;
  cta_url: string;
}

export interface EmailTemplatePreset {
  id: string;
  title: string;
  badgeText: string;
  badgeType: AdminEmailBadgeType;
  subject: string;
  headline: string;
  greeting: string;
  body: string;
  ctaText: string;
  ctaUrl: string;
  signOff: string;
}
