export enum HelpReportCategory {
  GENERAL_INQUIRY = 'general_inquiry',
  BUG_REPORT = 'bug_report',
  ACCOUNT_ISSUE = 'account_issue',
  FEATURE_REQUEST = 'feature_request',
  ABUSE_REPORT = 'abuse_report',
}

export const HELP_REPORT_CATEGORY_LABELS: Record<HelpReportCategory, string> = {
  [HelpReportCategory.GENERAL_INQUIRY]: 'General Inquiry',
  [HelpReportCategory.BUG_REPORT]: 'Bug / Technical Issue',
  [HelpReportCategory.ACCOUNT_ISSUE]: 'Account & Login Issue',
  [HelpReportCategory.FEATURE_REQUEST]: 'Feature Request',
  [HelpReportCategory.ABUSE_REPORT]: 'Report Content / Abuse',
};

export interface HelpReportSubmitPayload {
  email: string;
  category: HelpReportCategory;
  subject: string;
  message: string;
  attachment?: File | null;
  honeypot?: string | null;
}

export interface HelpReportResponse {
  status: string;
  message: string;
  category?: string;
}
