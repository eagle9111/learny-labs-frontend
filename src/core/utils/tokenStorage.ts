import { clearCookie, clearAllAuthCookies, setLoginCookie } from './cookieUtils';

const USER_TOKEN_KEY = 'learny_access_token';
const USER_REFRESH_TOKEN_KEY = 'learny_refresh_token';

let inMemoryAccessToken: string | null = null;

// IMMEDIATE SECURITY PURGE:
// In Tier 2 security architecture, tokens must NEVER be persisted in localStorage,
// sessionStorage, or JavaScript-accessible document.cookie.
// Access tokens reside ONLY in-memory (RAM) and are restored via silent HttpOnly cookie refresh.
// Purge any legacy tokens immediately on module load so client storage remains 100% clean.
if (typeof window !== 'undefined') {
  try {
    const staleTokenKeys = [
      USER_TOKEN_KEY,
      USER_REFRESH_TOKEN_KEY,
      'access_token',
      'refresh_token',
      'learny_admin_token',
      'learny_admin_refresh_token',
      'admin_access_token',
      'admin_refresh_token',
      'token',
      'auth_token',
      'token_type',
    ];
    staleTokenKeys.forEach((key) => {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
      clearCookie(key);
    });
  } catch {
    // Ignore environments where storage is restricted
  }
}

export const userTokenStorage = {
  /**
   * Returns the current access token from JavaScript memory only.
   * Never reads from localStorage or document.cookie.
   */
  get: (): string | null => {
    return inMemoryAccessToken;
  },

  /**
   * Refresh tokens are stored exclusively in HttpOnly cookies managed by the browser.
   * This always returns null to ensure JavaScript never reads or transmits refresh tokens manually.
   */
  getRefreshToken: (): string | null => {
    return null;
  },

  /**
   * Stores the access token strictly in JavaScript memory.
   * Actively ensures no tokens leak to localStorage, sessionStorage, or document.cookie.
   */
  set: (accessToken: string, _refreshToken?: string): void => {
    inMemoryAccessToken = accessToken || null;
    if (typeof window === 'undefined') return;

    try {
      localStorage.removeItem(USER_TOKEN_KEY);
      localStorage.removeItem('access_token');
      localStorage.removeItem(USER_REFRESH_TOKEN_KEY);
      localStorage.removeItem('refresh_token');
      sessionStorage.removeItem(USER_TOKEN_KEY);
      sessionStorage.removeItem('access_token');
      sessionStorage.removeItem(USER_REFRESH_TOKEN_KEY);
      sessionStorage.removeItem('refresh_token');
      clearCookie(USER_TOKEN_KEY);
      clearCookie('access_token');
      clearCookie(USER_REFRESH_TOKEN_KEY);
      clearCookie('refresh_token');
    } catch {
      // Storage unavailable or disabled
    }
    // Maintain non-sensitive indicator cookie so the app knows a session exists on page reload
    setLoginCookie('logged_in', 2592000);
  },

  remove: (): void => {
    inMemoryAccessToken = null;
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

export const adminTokenStorage = {
  /**
   * Returns the current admin access token from JavaScript memory only.
   * Never reads from localStorage or document.cookie.
   */
  get: (): string | null => {
    return inMemoryAdminToken;
  },

  /**
   * Admin refresh tokens are stored exclusively in HttpOnly cookies managed by the browser.
   * This always returns null to ensure JavaScript never reads or transmits admin refresh tokens manually.
   */
  getRefreshToken: (): string | null => {
    return null;
  },

  /**
   * Stores the admin access token strictly in JavaScript memory.
   * Actively ensures no admin tokens leak to localStorage, sessionStorage, or document.cookie.
   */
  set: (token: string, _refreshToken?: string | null): void => {
    inMemoryAdminToken = token || null;
    if (typeof window === 'undefined') return;

    try {
      localStorage.removeItem(ADMIN_TOKEN_KEY);
      localStorage.removeItem('admin_access_token');
      localStorage.removeItem(ADMIN_REFRESH_TOKEN_KEY);
      localStorage.removeItem('admin_refresh_token');
      sessionStorage.removeItem(ADMIN_TOKEN_KEY);
      sessionStorage.removeItem('admin_access_token');
      sessionStorage.removeItem(ADMIN_REFRESH_TOKEN_KEY);
      sessionStorage.removeItem('admin_refresh_token');
      clearCookie(ADMIN_TOKEN_KEY);
      clearCookie('admin_access_token');
      clearCookie(ADMIN_REFRESH_TOKEN_KEY);
      clearCookie('admin_refresh_token');
    } catch {
      // Ignore
    }
    // Maintain non-sensitive indicator cookie so the admin app knows a session exists on reload
    setLoginCookie('admin_logged_in', 2592000);
  },

  remove: (): void => {
    inMemoryAdminToken = null;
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
