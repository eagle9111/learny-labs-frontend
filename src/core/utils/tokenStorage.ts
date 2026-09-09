import { getCookie, setCookie, clearCookie, clearAllAuthCookies, setLoginCookie } from './cookieUtils';

const USER_TOKEN_KEY = 'learny_access_token';
const USER_REFRESH_TOKEN_KEY = 'learny_refresh_token';

let inMemoryAccessToken: string | null = null;
let inMemoryRefreshToken: string | null = null;

export const userTokenStorage = {
  get: (): string | null => {
    if (inMemoryAccessToken) return inMemoryAccessToken;
    if (typeof window === 'undefined') return null;

    let token = localStorage.getItem(USER_TOKEN_KEY) || localStorage.getItem('access_token');
    if (!token) {
      token = getCookie(USER_TOKEN_KEY) || getCookie('access_token');
      if (token) {
        try {
          localStorage.setItem(USER_TOKEN_KEY, token);
        } catch {
          // Ignore localStorage disabled / quota exceeded
        }
      }
    }
    if (token) {
      inMemoryAccessToken = token;
    }
    return token;
  },

  getRefreshToken: (): string | null => {
    if (inMemoryRefreshToken) return inMemoryRefreshToken;
    if (typeof window === 'undefined') return null;

    let refreshToken = localStorage.getItem(USER_REFRESH_TOKEN_KEY) || localStorage.getItem('refresh_token');
    if (!refreshToken) {
      refreshToken = getCookie(USER_REFRESH_TOKEN_KEY) || getCookie('refresh_token');
      if (refreshToken) {
        try {
          localStorage.setItem(USER_REFRESH_TOKEN_KEY, refreshToken);
        } catch {
          // Ignore
        }
      }
    }
    if (refreshToken) {
      inMemoryRefreshToken = refreshToken;
    }
    return refreshToken;
  },

  set: (accessToken: string, refreshToken?: string): void => {
    inMemoryAccessToken = accessToken || null;
    if (refreshToken) {
      inMemoryRefreshToken = refreshToken;
    }
    if (typeof window === 'undefined') return;

    try {
      if (accessToken) {
        localStorage.setItem(USER_TOKEN_KEY, accessToken);
        setCookie(USER_TOKEN_KEY, accessToken, 2592000);
      }
      if (refreshToken) {
        localStorage.setItem(USER_REFRESH_TOKEN_KEY, refreshToken);
        setCookie(USER_REFRESH_TOKEN_KEY, refreshToken, 2592000);
      }
    } catch {
      // Storage unavailable or disabled
    }
    setLoginCookie('logged_in', 2592000);
  },

  remove: (): void => {
    inMemoryAccessToken = null;
    inMemoryRefreshToken = null;
    if (typeof window === 'undefined') return;

    const keysToRemove = [
      USER_TOKEN_KEY,
      USER_REFRESH_TOKEN_KEY,
      'access_token',
      'refresh_token',
      'token',
      'auth_token',
      'token_type',
    ];
    try {
      keysToRemove.forEach((key) => {
        localStorage.removeItem(key);
        sessionStorage.removeItem(key);
      });
    } catch {
      // Ignore
    }
    clearCookie(USER_TOKEN_KEY);
    clearCookie(USER_REFRESH_TOKEN_KEY);
    clearCookie('logged_in');
    clearAllAuthCookies();
  },
};

const ADMIN_TOKEN_KEY = 'learny_admin_token';
const ADMIN_REFRESH_TOKEN_KEY = 'learny_admin_refresh_token';

let inMemoryAdminToken: string | null = null;
let inMemoryAdminRefreshToken: string | null = null;

export const adminTokenStorage = {
  get: (): string | null => {
    if (inMemoryAdminToken) return inMemoryAdminToken;
    if (typeof window === 'undefined') return null;

    let token = localStorage.getItem(ADMIN_TOKEN_KEY);
    if (!token) {
      token = getCookie(ADMIN_TOKEN_KEY);
      if (token) {
        try {
          localStorage.setItem(ADMIN_TOKEN_KEY, token);
        } catch {
          // Ignore
        }
      }
    }
    if (token) {
      inMemoryAdminToken = token;
    }
    return token;
  },

  getRefreshToken: (): string | null => {
    if (inMemoryAdminRefreshToken) return inMemoryAdminRefreshToken;
    if (typeof window === 'undefined') return null;

    let refreshToken = localStorage.getItem(ADMIN_REFRESH_TOKEN_KEY) || localStorage.getItem('admin_refresh_token');
    if (!refreshToken) {
      refreshToken = getCookie(ADMIN_REFRESH_TOKEN_KEY) || getCookie('admin_refresh_token');
      if (refreshToken) {
        try {
          localStorage.setItem(ADMIN_REFRESH_TOKEN_KEY, refreshToken);
        } catch {
          // Ignore
        }
      }
    }
    if (refreshToken) {
      inMemoryAdminRefreshToken = refreshToken;
    }
    return refreshToken;
  },

  set: (token: string, refreshToken?: string | null): void => {
    inMemoryAdminToken = token || null;
    if (refreshToken) {
      inMemoryAdminRefreshToken = refreshToken;
    }
    if (typeof window === 'undefined') return;

    try {
      if (token) {
        localStorage.setItem(ADMIN_TOKEN_KEY, token);
        setCookie(ADMIN_TOKEN_KEY, token, 2592000);
      }
      if (refreshToken) {
        localStorage.setItem(ADMIN_REFRESH_TOKEN_KEY, refreshToken);
        setCookie(ADMIN_REFRESH_TOKEN_KEY, refreshToken, 2592000);
      }
    } catch {
      // Ignore
    }
    setLoginCookie('admin_logged_in', 2592000);
  },

  remove: (): void => {
    inMemoryAdminToken = null;
    inMemoryAdminRefreshToken = null;
    if (typeof window === 'undefined') return;

    const keysToRemove = [
      ADMIN_TOKEN_KEY,
      ADMIN_REFRESH_TOKEN_KEY,
      'admin_access_token',
      'admin_refresh_token',
    ];
    try {
      keysToRemove.forEach((key) => {
        localStorage.removeItem(key);
        sessionStorage.removeItem(key);
      });
    } catch {
      // Ignore
    }
    clearCookie(ADMIN_TOKEN_KEY);
    clearCookie(ADMIN_REFRESH_TOKEN_KEY);
    clearCookie('admin_logged_in');
    clearAllAuthCookies();
  },
};
