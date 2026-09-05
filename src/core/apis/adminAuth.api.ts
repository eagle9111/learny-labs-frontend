import { postRequest, getRequest } from '@/core/apis/api_helpers';
import {
  AdminLoginRequest,
  AdminLoginResponse,
  AdminUser,
} from '@/features/admin/interfaces/admin.interface';

import { getCookie, setCookie, clearCookie, clearAllAuthCookies } from '@/core/utils/cookieUtils';

const ADMIN_TOKEN_KEY = 'learny_admin_token';
const ADMIN_REFRESH_TOKEN_KEY = 'learny_admin_refresh_token';

export const adminTokenStorage = {
  get: (): string | null => {
    if (typeof window === 'undefined') return null;
    let token = localStorage.getItem(ADMIN_TOKEN_KEY);
    if (!token) {
      token = getCookie(ADMIN_TOKEN_KEY);
      if (token) {
        localStorage.setItem(ADMIN_TOKEN_KEY, token);
      }
    }
    return token;
  },

  getRefreshToken: (): string | null => {
    if (typeof window === 'undefined') return null;
    let refreshToken = localStorage.getItem(ADMIN_REFRESH_TOKEN_KEY);
    if (!refreshToken) {
      refreshToken = getCookie(ADMIN_REFRESH_TOKEN_KEY);
      if (refreshToken) {
        localStorage.setItem(ADMIN_REFRESH_TOKEN_KEY, refreshToken);
      }
    }
    return refreshToken;
  },

  set: (token: string, refreshToken?: string | null): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(ADMIN_TOKEN_KEY, token);
    setCookie(ADMIN_TOKEN_KEY, token, 2592000);
    if (refreshToken) {
      localStorage.setItem(ADMIN_REFRESH_TOKEN_KEY, refreshToken);
      setCookie(ADMIN_REFRESH_TOKEN_KEY, refreshToken, 2592000);
    }
    setCookie('admin_logged_in', 'true', 2592000);
  },

  remove: (): void => {
    if (typeof window === 'undefined') return;
    const keysToRemove = [
      ADMIN_TOKEN_KEY,
      ADMIN_REFRESH_TOKEN_KEY,
      'admin_access_token',
      'admin_refresh_token',
      'token',
      'auth_token',
    ];
    keysToRemove.forEach((key) => {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    });
    clearAllAuthCookies();
  },
};

export const adminAuthApi = {
  login: async (credentials: AdminLoginRequest): Promise<AdminLoginResponse> => {
    const res = await postRequest<AdminLoginResponse>('/admin/auth/login', credentials);
    if (res.access_token) {
      adminTokenStorage.set(res.access_token, res.refresh_token);
    }
    return res;
  },

  getCurrentAdmin: async (): Promise<AdminUser> => {
    const token = adminTokenStorage.get();
    const config = token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : undefined;
    return await getRequest<AdminUser>('/admin/auth/me', config);
  },

  logout: async (): Promise<{ message: string }> => {
    const token = adminTokenStorage.get();
    const config = token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : undefined;
    try {
      return await postRequest<{ message: string }>('/admin/auth/logout', {}, config);
    } finally {
      adminTokenStorage.remove();
    }
  },
};
