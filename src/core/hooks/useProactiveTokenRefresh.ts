import { useEffect, useRef } from 'react';
import { postRequest } from '@/core/apis/api_helpers';
import { userTokenStorage } from '@/core/utils/tokenStorage';
import { useAuthStore } from '@/core/store/authStore';

/**
 * Proactive Silent Token Refresh Hook (User Auth)
 *
 * Runs a background interval that refreshes the user's access token
 * BEFORE it expires (default: every 12 minutes, well before the 15-minute expiry).
 * This prevents the user from being silently kicked out when idle.
 *
 * The hook is self-cleaning: it clears the interval on unmount or when the user logs out.
 */

const REFRESH_INTERVAL_MS = 12 * 60 * 1000; // 12 minutes

export const useProactiveTokenRefresh = (): void => {
  const user = useAuthStore((state) => state.user);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Only start the proactive refresh loop when a user is authenticated
    if (!user) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    const silentRefresh = async () => {
      try {
        const refreshToken = userTokenStorage.getRefreshToken();
        if (!refreshToken) return;

        const res = await postRequest<{
          access_token?: string;
          refresh_token?: string;
        }>('/auth/refresh', { refresh_token: refreshToken });

        if (res?.access_token) {
          userTokenStorage.set(res.access_token, res.refresh_token || refreshToken);
        }
      } catch {
        // Silently fail — the reactive 401 handler will catch real expiry
        // and redirect to login if the refresh token itself is expired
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
  }, [user]);
};
