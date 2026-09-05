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

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,

  setUser: (user) => set({ user }),

  fetchUser: async () => {
    const accessToken = userTokenStorage.get();
    const refreshToken = userTokenStorage.getRefreshToken();
    const hasCookie =
      typeof document !== 'undefined' && document.cookie.includes('logged_in=true');

    // If no tokens and no login cookie exist, user is unauthenticated
    if (!accessToken && !refreshToken && !hasCookie) {
      set({ user: null, loading: false });
      return;
    }

    try {
      set({ loading: true });

      // 1. First attempt: fetch current user profile using active credentials
      const user = await authService.getCurrentUser();
      setLoginCookie('logged_in');
      set({ user, loading: false });
    } catch {
      // 2. Fallback: if fetch failed, attempt a silent token refresh using refresh token
      if (refreshToken) {
        try {
          const refreshRes = await postRequest<{ access_token?: string; refresh_token?: string }>(
            '/auth/refresh',
            { refresh_token: refreshToken }
          );

          if (refreshRes?.access_token) {
            userTokenStorage.set(refreshRes.access_token, refreshRes.refresh_token || refreshToken);
            setLoginCookie('logged_in');
            const user = await authService.getCurrentUser();
            set({ user, loading: false });
            return;
          }
        } catch {
          // Refresh failed
        }
      }

      // 3. Clear invalid credentials if both attempts fail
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
