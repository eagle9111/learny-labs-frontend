import {
  adminReviewsApi,
  GetAdminUserRatesParams,
} from '@/core/apis/adminReviews.api';
import { AdminReviewListResponse } from '../interfaces/admin.interface';

export const adminReviewsService = {
  getUserRates: async (
    params: GetAdminUserRatesParams = {}
  ): Promise<AdminReviewListResponse> => {
    return await adminReviewsApi.getUserRates(params);
  },
};
