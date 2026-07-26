import { postRequest, getRequest } from '@/core/apis/api_helpers';
import { LoginResponse, User } from '../interfaces/auth.interface';

export const authService = {
  loginWithGoogle: async (token: string) => {
    return await postRequest<LoginResponse>('/auth/google/login', { token });
  },
  getCurrentUser: async () => {
    return await getRequest<User>('/auth/me');
  },
  logout: async () => {
    return await postRequest('/auth/logout', {});
  }
};

