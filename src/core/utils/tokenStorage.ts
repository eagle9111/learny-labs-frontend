const USER_TOKEN_KEY = 'learny_access_token';
const USER_REFRESH_TOKEN_KEY = 'learny_refresh_token';

export const userTokenStorage = {
  get: (): string | null => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(USER_TOKEN_KEY);
  },
  getRefreshToken: (): string | null => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(USER_REFRESH_TOKEN_KEY);
  },
  set: (accessToken: string, refreshToken?: string): void => {
    if (typeof window !== 'undefined') {
      if (accessToken) localStorage.setItem(USER_TOKEN_KEY, accessToken);
      if (refreshToken) localStorage.setItem(USER_REFRESH_TOKEN_KEY, refreshToken);
    }
  },
  remove: (): void => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(USER_TOKEN_KEY);
      localStorage.removeItem(USER_REFRESH_TOKEN_KEY);
    }
  },
};
