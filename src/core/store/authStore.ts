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
    let accessToken = userTokenStorage.get();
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

      // If in-memory access token was cleared on page reload, but logged_in cookie indicates
      // an active session, silently refresh to populate in-memory state before fetching profile!
      if (!accessToken && hasCookie) {
        try {
          const refreshRes = await authService.syncSession();
          if (refreshRes?.access_token) {
            accessToken = refreshRes.access_token;
          }
        } catch {
          // If refresh failed, continue to getCurrentUser attempt or fallback
        }
      }

      // Fetch current user profile using in-memory Bearer token or active credentials
      const user = await authService.getCurrentUser();
      if (fetchId !== currentFetchId) return;

      setLoginCookie('logged_in');
      set({ user, loading: false });
    } catch {
      if (fetchId !== currentFetchId) return;

      // Fallback: if initial fetch failed (e.g. token expired mid-flight), attempt silent refresh
      if (hasCookie) {
        try {
          const refreshRes = await authService.syncSession();
          if (fetchId !== currentFetchId) return;

          if (refreshRes?.access_token) {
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
