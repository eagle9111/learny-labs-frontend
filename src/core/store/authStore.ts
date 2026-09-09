import { create } from 'zustand';
import { User } from '@/features/auth/interfaces/auth.interface';
import { authService } from '@/features/auth/services/auth.service';
import { useProjectStore } from '@/core/store/projectStore';
import { clearCookie, setLoginCookie, clearAllAuthCookies } from '@/core/utils/cookieUtils';
import { userTokenStorage } from '@/core/utils/tokenStorage';
import { setLoggingOut, postRequest } from '@/core/apis/api_helpers';

interface AuthState {
  user: User | null;
  loading: boolean;
  fetchUser: () => Promise<void>;
  logoutUser: () => Promise<void>;
  setUser: (user: User | null) => void;
}

let currentFetchId = 0;

export const invalidatePendingAuthFetches = (): void => {
  currentFetchId += 1;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,

  setUser: (user) => {
    currentFetchId += 1;
    set({ user });
  },

  fetchUser: async () => {
    const fetchId = ++currentFetchId;
    const accessToken = userTokenStorage.get();
    const hasCookie =
      typeof document !== 'undefined' && document.cookie.includes('logged_in=true');

    // If no access token in memory and no login cookie exist, user is unauthenticated
    if (!accessToken && !hasCookie) {
      if (fetchId === currentFetchId) {
        set({ user: null, loading: false });
      }
      return;
    }

    try {
      if (fetchId === currentFetchId) {
        set({ loading: true });
      }

      // 1. First attempt: fetch current user profile using active credentials / HttpOnly cookies
      const user = await authService.getCurrentUser();
      if (fetchId !== currentFetchId) return;

      setLoginCookie('logged_in');
      set({ user, loading: false });
    } catch {
      if (fetchId !== currentFetchId) return;

      // 2. Fallback: if fetch failed, attempt a silent token refresh via HttpOnly cookie or stored refresh token
      const storedRefreshToken = userTokenStorage.getRefreshToken();
      if (hasCookie || storedRefreshToken) {
        try {
          const refreshConfig = storedRefreshToken
            ? { headers: { 'X-Refresh-Token': storedRefreshToken } }
            : undefined;
          const refreshRes = await postRequest<{ access_token?: string; refresh_token?: string }>(
            '/auth/refresh',
            storedRefreshToken ? { refresh_token: storedRefreshToken } : {},
            refreshConfig
          );

          if (fetchId !== currentFetchId) return;

          if (refreshRes?.access_token) {
            userTokenStorage.set(refreshRes.access_token, refreshRes.refresh_token);
            setLoginCookie('logged_in');
            const user = await authService.getCurrentUser();
            if (fetchId !== currentFetchId) return;
            set({ user, loading: false });
            return;
          }
        } catch {
          // Refresh failed
        }
      }

      if (fetchId !== currentFetchId) return;

      userTokenStorage.remove();
      clearCookie('logged_in');
      useProjectStore.getState().resetProjectState();
      set({ user: null, loading: false });
    }
  },

  logoutUser: async () => {
    setLoggingOut(true);

    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout request failed', error);
    } finally {
      userTokenStorage.remove();
      clearAllAuthCookies();
      useProjectStore.getState().resetProjectState();

      if (typeof window !== 'undefined') {
        window.location.href = '/login';
        return;
      }
      set({ user: null, loading: false });
    }
  },
}));
