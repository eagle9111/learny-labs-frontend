import { useEffect, useRef } from 'react';
import { postRequest } from '@/core/apis/api_helpers';
import { adminTokenStorage } from '@/core/apis/adminAuth.api';
import { useAdminAuthStore } from '@/features/admin/store/adminAuthStore';

/**
 * Dynamic Proactive Silent Token Refresh Hook (Admin Auth)
 *
 * Reads the JWT `exp` timestamp dynamically and automatically schedules
 * a silent token refresh before expiry.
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

export const useAdminProactiveTokenRefresh = (): void => {
  const adminUser = useAdminAuthStore((state) => state.adminUser);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isRefreshingRef = useRef<boolean>(false);
  const failedAttemptsRef = useRef<number>(0);
  const isTerminatedRef = useRef<boolean>(false);

  useEffect(() => {
    if (!adminUser) {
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
        const hasAdminCookie =
          typeof document !== 'undefined' &&
          document.cookie.includes('admin_logged_in=true');
        const hasToken = !!adminTokenStorage.get();
        if (!hasAdminCookie && !hasToken) {
          isRefreshingRef.current = false;
          return false;
        }

        const res = await postRequest<{
          access_token?: string;
          refresh_token?: string;
        }>('/admin/auth/refresh', {});

        if (res?.access_token) {
          adminTokenStorage.set(res.access_token);
          failedAttemptsRef.current = 0;
          isRefreshingRef.current = false;
          return true;
        }
        isRefreshingRef.current = false;
        return false;
      } catch (err: unknown) {
        isRefreshingRef.current = false;
        failedAttemptsRef.current += 1;

        const errObj = err as { status?: number; statusCode?: number; response?: { status?: number; data?: unknown }; message?: string };
        const status = errObj?.status || errObj?.statusCode || errObj?.response?.status;
        const msg = String(errObj?.message || JSON.stringify(errObj?.response?.data || '')).toLowerCase();

        // If the refresh token is revoked or unauthorized (401/403), stop retrying and log out immediately!
        if (status === 401 || status === 403 || msg.includes('revoked') || msg.includes('invalid')) {
          isTerminatedRef.current = true;
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
          }
          await useAdminAuthStore.getState().logoutAdmin();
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

      const token = adminTokenStorage.get();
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
          // Token is already expired — back off to 30s to avoid hammering backend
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
      const token = adminTokenStorage.get();
      const exp = parseJwtExp(token);
      if (exp) {
        const expiresInMs = exp * 1000 - Date.now();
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
  }, [adminUser]);
};
