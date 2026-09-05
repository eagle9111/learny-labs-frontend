import { useEffect, useRef } from 'react';
import { postRequest } from '@/core/apis/api_helpers';
import { userTokenStorage } from '@/core/utils/tokenStorage';
import { setLoginCookie } from '@/core/utils/cookieUtils';
import { useAuthStore } from '@/core/store/authStore';

/**
 * Dynamic Proactive Silent Token Refresh Hook (User Auth)
 *
 * Reads the JWT `exp` timestamp dynamically and automatically schedules
 * a silent token refresh before expiry (e.g. 20s before expiry for 1-minute tokens,
 * or 14.5 mins for 15-minute tokens).
 *
 * Prevents active or idle users from ever being kicked out.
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

export const useProactiveTokenRefresh = (): void => {
  const user = useAuthStore((state) => state.user);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isRefreshingRef = useRef<boolean>(false);
  const failedAttemptsRef = useRef<number>(0);
  const isTerminatedRef = useRef<boolean>(false);

  useEffect(() => {
    if (!user) {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      failedAttemptsRef.current = 0;
      isTerminatedRef.current = false;
      return;
    }

    isTerminatedRef.current = false;

    const silentRefresh = async (): Promise<boolean> => {
      if (isTerminatedRef.current || isRefreshingRef.current) return false;
      isRefreshingRef.current = true;
      try {
        const refreshToken = userTokenStorage.getRefreshToken();
        if (!refreshToken) {
          isRefreshingRef.current = false;
          return false;
        }

        const res = await postRequest<{
          access_token?: string;
          refresh_token?: string;
        }>('/auth/refresh', { refresh_token: refreshToken });

        if (res?.access_token) {
          userTokenStorage.set(res.access_token, res.refresh_token || refreshToken);
          setLoginCookie('logged_in');
          failedAttemptsRef.current = 0;
          isRefreshingRef.current = false;
          return true;
        }
        isRefreshingRef.current = false;
        return false;
      } catch (err: unknown) {
        failedAttemptsRef.current += 1;
        isRefreshingRef.current = false;

        const errObj = err as { status?: number; statusCode?: number; response?: { status?: number; data?: unknown }; message?: string };
        const status = errObj?.status || errObj?.statusCode || errObj?.response?.status;
        const msg = String(errObj?.message || JSON.stringify(errObj?.response?.data || '')).toLowerCase();

        if (status === 401 || status === 403 || msg.includes('revoked') || msg.includes('invalid')) {
          isTerminatedRef.current = true;
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
          }
          await useAuthStore.getState().logoutUser();
          return false;
        }

        return false;
      }
    };

    const scheduleNextRefresh = () => {
      if (isTerminatedRef.current) return;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      // If we failed 3+ times in a row, back off for 2 minutes to prevent rate limiting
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
          // Already expired — back off to at least 30s to avoid hammering backend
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
        checkAndRefreshIfNeeded();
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
      if (typeof window !== 'undefined') {
        window.removeEventListener('focus', handleVisibilityOrFocus);
        document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      }
    };
  }, [user]);
};
