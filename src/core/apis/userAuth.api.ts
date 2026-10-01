import { postRequest } from '@/core/apis/api_helpers';

export interface UnsubscribeResponse {
  unsubscribed: boolean;
  email: string;
}

export const userAuthApi = {
  unsubscribe: async (email: string, token?: string): Promise<UnsubscribeResponse> => {
    const query = new URLSearchParams({ email });
    if (token) {
      query.set('token', token);
    }
    return await postRequest<UnsubscribeResponse>(
      `/auth/unsubscribe?${query.toString()}`,
      {}
    );
  },
};
