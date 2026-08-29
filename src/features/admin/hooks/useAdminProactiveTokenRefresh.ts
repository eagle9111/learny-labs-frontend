import { useEffect, useRef } from 'react';
import { postRequest } from '@/core/apis/api_helpers';
import { adminTokenStorage } from '@/core/apis/adminAuth.api';
import { useAdminAuthStore } from '@/features/admin/store/adminAuthStore';

/**
 * Proactive Silent Token Refresh Hook (Admin Auth)
 *
 * Runs a background interval that refreshes the admin's access token
 * BEFORE it expires (default: every 12 minutes, well before the 15-minute expiry).
 * This prevents the admin from being silently kicked out when idle.
 *
 * The admin refresh token lives in an HttpOnly cookie (set by the backend),
 * so we just POST to the refresh endpoint with credentials and the browser
 * attaches the cookie automatically. The backend returns a new access_token
 * which we store in localStorage.
 */

const REFRESH_INTERVAL_MS = 12 * 60 * 1000; // 12 minutes

export const useAdminProactiveTokenRefresh = (): void => {
  const adminUser = useAdminAuthStore((state) => state.adminUser);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!adminUser) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    const silentRefresh = async () => {
      try {
        const res = await postRequest<{
          access_token?: string;
          refresh_token?: string;
        }>('/admin/auth/refresh', {
          refresh_token: adminTokenStorage.getRefreshToken() || undefined
        });

        if (res?.access_token) {
          adminTokenStorage.set(res.access_token, res.refresh_token);
        }
      } catch {
        // Silently fail — the reactive 401 handler will catch real expiry
      }
    };

    // Refresh periodically every REFRESH_INTERVAL_MS (12 minutes)
    intervalRef.current = setInterval(silentRefresh, REFRESH_INTERVAL_MS);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [adminUser]);
};
