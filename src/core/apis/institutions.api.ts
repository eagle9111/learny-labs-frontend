import { getRequest } from '@/core/apis/api_helpers';

export interface PublicInstitutionItem {
  id: string;
  name: string;
  slug: string;
  logo_url?: string | null;
  website_url?: string | null;
  students_count?: number;
  created_at?: string | null;
}

export interface PublicInstitutionsResponse {
  institutions: PublicInstitutionItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export const institutionsApi = {
  getActiveInstitutions: async (page = 1, pageSize = 50): Promise<PublicInstitutionsResponse> => {
    return getRequest<PublicInstitutionsResponse>(`/organization/public/active?page=${page}&page_size=${pageSize}`);
  },
};
