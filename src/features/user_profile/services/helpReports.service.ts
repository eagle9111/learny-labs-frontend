import { postRequest } from '@/core/apis/api_helpers';
import { HelpReportSubmitPayload, HelpReportResponse } from '../types/helpReports.types';

export const helpReportsService = {
  submitHelpReport: async (payload: HelpReportSubmitPayload): Promise<HelpReportResponse> => {
    const formData = new FormData();
    formData.append('email', payload.email.trim());
    formData.append('category', payload.category);
    formData.append('subject', payload.subject.trim());
    formData.append('message', payload.message.trim());

    if (payload.attachment) {
      formData.append('attachment', payload.attachment, payload.attachment.name);
    }

    if (payload.honeypot) {
      formData.append('honeypot', payload.honeypot);
    }

    return await postRequest<HelpReportResponse>('/support/report', formData);
  },
};
