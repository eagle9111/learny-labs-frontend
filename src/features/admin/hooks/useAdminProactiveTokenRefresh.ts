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

  useEffect(() => {
    if (!adminUser) {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      return;
    }

    const silentRefresh = async () => {
      try {
        const res = await postRequest<{
          access_token?: string;
          refresh_token?: string;
        }>('/admin/auth/refresh', {
          refresh_token: adminTokenStorage.getRefreshToken() || undefined,
        });

        if (res?.access_token) {
          adminTokenStorage.set(res.access_token, res.refresh_token);
        }
      } catch {
        // Silently fail — the reactive 401 handler will catch real expiry
      }
    };

    const scheduleNextRefresh = () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      const token = adminTokenStorage.get();
      const exp = parseJwtExp(token);
      let delayMs = 12 * 60 * 1000; // default fallback 12 mins

      if (exp) {
        const expiresInMs = exp * 1000 - Date.now();
        if (expiresInMs > 25000) {
          delayMs = expiresInMs - 20000;
        } else {
          delayMs = Math.max(3000, expiresInMs - 5000);
        }
      }

      timeoutRef.current = setTimeout(async () => {
        await silentRefresh();
        scheduleNextRefresh();
      }, delayMs);
    };

    const checkAndRefreshIfNeeded = async () => {
      const token = adminTokenStorage.get();
      const exp = parseJwtExp(token);
      if (exp) {
        const expiresInMs = exp * 1000 - Date.now();
        if (expiresInMs < 30000) {
          await silentRefresh();
        }
      }
      scheduleNextRefresh();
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
