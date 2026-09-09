import { deleteRequest, getRequest, postRequest, putRequest } from '@/core/apis/api_helpers';
import {
  AppReviewPayload,
  AppReviewResponse,
  AppReviewStatusResponse,
} from '@/features/review/interfaces/review.interface';

export const reviewApi = {
  submitReview: async (payload: AppReviewPayload): Promise<AppReviewResponse> => {
    return await postRequest<AppReviewResponse, AppReviewPayload>('/reviews', payload);
  },

  updateReview: async (payload: AppReviewPayload): Promise<AppReviewResponse> => {
    return await putRequest<AppReviewResponse, AppReviewPayload>('/reviews', payload);
  },

  deleteReview: async (): Promise<{ status: string; deleted: boolean }> => {
    return await deleteRequest<{ status: string; deleted: boolean }>('/reviews');
  },

  getReviewStatus: async (): Promise<AppReviewStatusResponse> => {
    return await getRequest<AppReviewStatusResponse>('/reviews/status');
  },
};

