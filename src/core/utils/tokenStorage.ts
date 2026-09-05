import { getCookie, setCookie, clearCookie } from './cookieUtils';

const USER_TOKEN_KEY = 'learny_access_token';
const USER_REFRESH_TOKEN_KEY = 'learny_refresh_token';

export const userTokenStorage = {
  get: (): string | null => {
    if (typeof window === 'undefined') return null;
    let token = localStorage.getItem(USER_TOKEN_KEY);
    if (!token) {
      // Fallback to cross-subdomain root cookie
      token = getCookie(USER_TOKEN_KEY);
      if (token) {
        localStorage.setItem(USER_TOKEN_KEY, token);
      }
    }
    return token;
  },

  getRefreshToken: (): string | null => {
    if (typeof window === 'undefined') return null;
    let refreshToken = localStorage.getItem(USER_REFRESH_TOKEN_KEY);
    if (!refreshToken) {
      // Fallback to cross-subdomain root cookie
      refreshToken = getCookie(USER_REFRESH_TOKEN_KEY);
      if (refreshToken) {
        localStorage.setItem(USER_REFRESH_TOKEN_KEY, refreshToken);
      }
    }
    return refreshToken;
  },

  set: (accessToken: string, refreshToken?: string): void => {
    if (typeof window === 'undefined') return;
    if (accessToken) {
      localStorage.setItem(USER_TOKEN_KEY, accessToken);
      setCookie(USER_TOKEN_KEY, accessToken, 2592000);
    }
    if (refreshToken) {
      localStorage.setItem(USER_REFRESH_TOKEN_KEY, refreshToken);
      setCookie(USER_REFRESH_TOKEN_KEY, refreshToken, 2592000);
    }
    setCookie('logged_in', 'true', 2592000);
  },

  remove: (): void => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(USER_TOKEN_KEY);
    localStorage.removeItem(USER_REFRESH_TOKEN_KEY);
    clearCookie(USER_TOKEN_KEY);
    clearCookie(USER_REFRESH_TOKEN_KEY);
    clearCookie('logged_in');
  },
};
