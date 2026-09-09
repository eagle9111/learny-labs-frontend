import { clearAllAuthCookies, setLoginCookie } from './cookieUtils';

const USER_TOKEN_KEY = 'learny_access_token';
const USER_REFRESH_TOKEN_KEY = 'learny_refresh_token';

// In-memory access token: never exposed to localStorage or document.cookie
let inMemoryAccessToken: string | null = null;

/**
 * Purges any legacy tokens that were previously saved in localStorage or sessionStorage.
 */
export const purgeLegacyStorageTokens = (): void => {
  if (typeof window === 'undefined') return;
  const legacyKeys = [
    USER_TOKEN_KEY,
    USER_REFRESH_TOKEN_KEY,
    'access_token',
    'refresh_token',
    'token',
    'auth_token',
    'token_type',
    'learny_admin_token',
    'learny_admin_refresh_token',
    'admin_access_token',
    'admin_refresh_token'
  ];
  try {
    legacyKeys.forEach((key) => {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    });
  } catch (err) {
    console.warn('[tokenStorage] Error purging legacy tokens:', err);
  }
};

export const userTokenStorage = {
  get: (): string | null => {
    return inMemoryAccessToken;
  },

  getRefreshToken: (): string | null => {
    // Refresh token is strictly HttpOnly; JavaScript cannot and should not read it
    return null;
  },

  set: (accessToken: string, _refreshToken?: string): void => {
    inMemoryAccessToken = accessToken || null;
    purgeLegacyStorageTokens();
    setLoginCookie('logged_in', 2592000);
  },

  remove: (): void => {
    inMemoryAccessToken = null;
    purgeLegacyStorageTokens();
    clearAllAuthCookies();
  },
};

let inMemoryAdminToken: string | null = null;

export const adminTokenStorage = {
  get: (): string | null => {
    return inMemoryAdminToken;
  },

  getRefreshToken: (): string | null => {
    return null;
  },

  set: (token: string, _refreshToken?: string | null): void => {
    inMemoryAdminToken = token || null;
    purgeLegacyStorageTokens();
    setLoginCookie('admin_logged_in', 2592000);
  },

  remove: (): void => {
    inMemoryAdminToken = null;
    purgeLegacyStorageTokens();
    clearAllAuthCookies();
  },
};

