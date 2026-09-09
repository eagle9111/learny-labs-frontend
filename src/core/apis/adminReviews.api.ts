import { getRequest } from '@/core/apis/api_helpers';
import { adminTokenStorage } from './adminAuth.api';
import {
  AdminReviewListResponse,
  AdminReviewRatingFilter,
  AdminReviewSortBy,
} from '@/features/admin/interfaces/admin.interface';

export interface GetAdminUserRatesParams {
  page?: number;
  pageSize?: number;
  rating?: AdminReviewRatingFilter;
  sortBy?: AdminReviewSortBy;
  search?: string;
}

export const adminReviewsApi = {
  getUserRates: async (
    params: GetAdminUserRatesParams = {}
  ): Promise<AdminReviewListResponse> => {
    const token = adminTokenStorage.get();
    const config = token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : undefined;

    const query = new URLSearchParams();
    if (params.page) query.append('page', params.page.toString());
    if (params.pageSize) query.append('page_size', params.pageSize.toString());
    if (params.rating && params.rating !== AdminReviewRatingFilter.ALL) {
      query.append('rating', params.rating);
    }
    if (params.sortBy) query.append('sort_by', params.sortBy);
    if (params.search && params.search.trim()) {
      query.append('search', params.search.trim());
    }

    const endpoint = `/admin/user-rates?${query.toString()}`;
    return await getRequest<AdminReviewListResponse>(endpoint, config);
  },
};
