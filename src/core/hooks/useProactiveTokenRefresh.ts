import { useEffect, useRef } from 'react';
import { postRequest } from '@/core/apis/api_helpers';
import { userTokenStorage } from '@/core/utils/tokenStorage';
import { setLoginCookie } from '@/core/utils/cookieUtils';
import { useAuthStore } from '@/core/store/authStore';

/**
 * Dynamic Proactive Silent Token Refresh Hook (User Auth)
 *
 * Reads the JWT `exp` timestamp dynamically and automatically schedules
 * a silent token refresh before expiry.
 *
 * Includes a module-level single-flight mutex (`activeRefreshPromise`) to
 * completely eliminate race conditions and unexpected logouts when returning
 * to the tab or switching apps on mobile.
 */

function parseJwtExp(token: string | null): number | null {
  if (!token) return null;
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const parsed = JSON.parse(jsonPayload);
    return typeof parsed.exp === 'number' ? parsed.exp : null;
  } catch {
    return null;
  }
}

// Module-level single-flight mutex across all hook callers & components
let activeRefreshPromise: Promise<boolean> | null = null;

export const useProactiveTokenRefresh = (): void => {
  const user = useAuthStore((state) => state.user);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const failedAttemptsRef = useRef<number>(0);
  const isTerminatedRef = useRef<boolean>(false);
  const visibilityDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!user) {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      if (visibilityDebounceRef.current) {
        clearTimeout(visibilityDebounceRef.current);
        visibilityDebounceRef.current = null;
      }
      failedAttemptsRef.current = 0;
      isTerminatedRef.current = false;
      return;
    }

    isTerminatedRef.current = false;

    const silentRefresh = async (): Promise<boolean> => {
      if (isTerminatedRef.current) return false;

      // Single-flight deduplication: return in-flight promise if already refreshing
      if (activeRefreshPromise) {
        return activeRefreshPromise;
      }

      activeRefreshPromise = (async () => {
        try {
          const storedRefreshToken = userTokenStorage.getRefreshToken();
          const hasCookie = typeof document !== 'undefined' && document.cookie.includes('logged_in=true');
          if (!hasCookie && !storedRefreshToken) {
            return false;
          }

          const refreshConfig = storedRefreshToken
            ? { headers: { 'X-Refresh-Token': storedRefreshToken } }
            : undefined;

          const res = await postRequest<{
            access_token?: string;
            refresh_token?: string;
          }>(
            '/auth/refresh',
            storedRefreshToken ? { refresh_token: storedRefreshToken } : {},
            refreshConfig
          );

          if (res?.access_token) {
            userTokenStorage.set(res.access_token, res.refresh_token || storedRefreshToken || undefined);
            setLoginCookie('logged_in');
            failedAttemptsRef.current = 0;
            return true;
          }
          return false;
        } catch (err: unknown) {
          failedAttemptsRef.current += 1;

          const errObj = err as { status?: number; statusCode?: number; response?: { status?: number; data?: unknown }; message?: string };
          const status = errObj?.status || errObj?.statusCode || errObj?.response?.status;
          const msg = String(errObj?.message || JSON.stringify(errObj?.response?.data || '')).toLowerCase();

          // Only terminate session if repeated attempts fail with definitive auth revocation
          // AND current access token is not still valid
          const currentToken = userTokenStorage.get();
          const currentExp = parseJwtExp(currentToken);
          const hasValidToken = currentExp ? currentExp * 1000 > Date.now() : false;

          if ((status === 401 || status === 403 || msg.includes('revoked') || msg.includes('invalid')) && !hasValidToken && failedAttemptsRef.current >= 2) {
            isTerminatedRef.current = true;
            if (timeoutRef.current) {
              clearTimeout(timeoutRef.current);
              timeoutRef.current = null;
            }
            await useAuthStore.getState().logoutUser();
            return false;
          }

          return false;
        } finally {
          activeRefreshPromise = null;
        }
      })();

      return activeRefreshPromise;
    };

    const scheduleNextRefresh = () => {
      if (isTerminatedRef.current) return;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      // If failed 3+ times, back off for 2 minutes
      if (failedAttemptsRef.current >= 3) {
        timeoutRef.current = setTimeout(async () => {
          if (isTerminatedRef.current) return;
          failedAttemptsRef.current = 0;
          await silentRefresh();
          scheduleNextRefresh();
        }, 120000);
        return;
      }

      const token = userTokenStorage.get();
      if (!token) return;

      const exp = parseJwtExp(token);
      let delayMs = 12 * 60 * 1000; // default fallback 12 mins

      if (exp) {
        const expiresInMs = exp * 1000 - Date.now();
        if (expiresInMs > 25000) {
          delayMs = expiresInMs - 20000;
        } else if (expiresInMs > 0) {
          delayMs = Math.max(5000, expiresInMs - 5000);
        } else {
          // Already expired — back off to 30s to avoid hammering backend
          delayMs = 30000;
        }
      }

      timeoutRef.current = setTimeout(async () => {
        if (isTerminatedRef.current) return;
        const refreshed = await silentRefresh();
        if (refreshed) {
          scheduleNextRefresh();
        } else if (!isTerminatedRef.current && failedAttemptsRef.current < 3) {
          scheduleNextRefresh();
        }
      }, delayMs);
    };

    const checkAndRefreshIfNeeded = async () => {
      if (isTerminatedRef.current || failedAttemptsRef.current >= 3) return;
      const token = userTokenStorage.get();
      const exp = parseJwtExp(token);
      if (exp) {
        const expiresInMs = exp * 1000 - Date.now();
        // If expired or expiring within 30 seconds, refresh immediately
        if (expiresInMs < 30000) {
          await silentRefresh();
        }
      }
      if (!isTerminatedRef.current) {
        scheduleNextRefresh();
      }
    };

    const handleVisibilityOrFocus = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        if (visibilityDebounceRef.current) clearTimeout(visibilityDebounceRef.current);
        visibilityDebounceRef.current = setTimeout(() => {
          checkAndRefreshIfNeeded();
        }, 150);
      }
    };

    scheduleNextRefresh();

    if (typeof window !== 'undefined') {
      window.addEventListener('focus', handleVisibilityOrFocus);
      document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      if (visibilityDebounceRef.current) {
        clearTimeout(visibilityDebounceRef.current);
        visibilityDebounceRef.current = null;
      }
      if (typeof window !== 'undefined') {
        window.removeEventListener('focus', handleVisibilityOrFocus);
        document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      }
    };
  }, [user]);
};
