import { create } from 'zustand';
import { User } from '@/features/auth/interfaces/auth.interface';
import { authService } from '@/features/auth/services/auth.service';
import { useProjectStore } from '@/core/store/projectStore';
import { clearCookie, setLoginCookie } from '@/core/utils/cookieUtils';
import { userTokenStorage } from '@/core/utils/tokenStorage';

interface AuthState {
  user: User | null;
  loading: boolean;
  fetchUser: () => Promise<void>;
  syncSession: (refreshToken: string) => Promise<void>;
  logoutUser: () => Promise<void>;
  setUser: (user: User | null) => void;
}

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

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,

  setUser: (user) => set({ user }),

  syncSession: async (refreshToken: string) => {
    try {
      set({ loading: true });
      const data = await authService.syncSession(refreshToken);
      if (data.access_token) {
        userTokenStorage.set(data.access_token, data.refresh_token || refreshToken);
        setLoginCookie('logged_in');
      }
      set({ user: data.user, loading: false });
    } catch (error) {
      userTokenStorage.remove();
      clearCookie('logged_in');
      useProjectStore.getState().resetProjectState();
      set({ user: null, loading: false });
    }
  },

  fetchUser: async () => {
    const accessToken = userTokenStorage.get();
    const refreshToken = userTokenStorage.getRefreshToken();
    const hasCookie =
      typeof document !== 'undefined' && document.cookie.includes('logged_in=true');

    // If neither stored tokens nor session cookie exist, user is unauthenticated
    if (!accessToken && !refreshToken && !hasCookie) {
      set({ user: null, loading: false });
      return;
    }

    try {
      set({ loading: true });

      // If access token is missing or expired, but we have a valid refresh token, proactively refresh!
      if (refreshToken) {
        const exp = parseJwtExp(accessToken);
        if (!accessToken || (exp && exp * 1000 - Date.now() < 30000)) {
          const syncData = await authService.syncSession(refreshToken);
          if (syncData?.access_token) {
            userTokenStorage.set(syncData.access_token, syncData.refresh_token || refreshToken);
            setLoginCookie('logged_in');
          }
          set({ user: syncData.user, loading: false });
          return;
        }
      }

      // If accessToken is missing from this origin/tab, but session cookie exists, restore session via cookie
      if (!accessToken && hasCookie) {
        try {
          const syncData = await authService.syncSession('');
          if (syncData?.access_token) {
            userTokenStorage.set(syncData.access_token, syncData.refresh_token || undefined);
            setLoginCookie('logged_in');
            set({ user: syncData.user, loading: false });
            return;
          }
        } catch {
          // Fall through to getCurrentUser
        }
      }

      const data = await authService.getCurrentUser();
      setLoginCookie('logged_in');
      set({ user: data, loading: false });
    } catch (error) {
      // If direct fetch failed and we have a refreshToken OR session cookie, try refresh as fallback
      if (refreshToken || hasCookie) {
        try {
          const syncData = await authService.syncSession(refreshToken || '');
          if (syncData?.access_token) {
            userTokenStorage.set(syncData.access_token, syncData.refresh_token || refreshToken || undefined);
            setLoginCookie('logged_in');
            set({ user: syncData.user, loading: false });
            return;
          }
        } catch {
          // Fallback refresh failed as well
        }
      }

      userTokenStorage.remove();
      clearCookie('logged_in');
      useProjectStore.getState().resetProjectState();
      set({ user: null, loading: false });
    }
  },

  logoutUser: async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout failed', error);
    } finally {
      // Clear client-side cookie and local token storage
      userTokenStorage.remove();
      clearCookie('logged_in');
      useProjectStore.getState().resetProjectState();
      set({ user: null, loading: false });

      if (typeof window !== 'undefined') {
        const hostname = window.location.hostname;
        const port = window.location.port ? `:${window.location.port}` : '';
        if (hostname.startsWith('workspace.')) {
          const mainHost = hostname.replace(/^workspace\./, '');
          window.location.href = `${window.location.protocol}//${mainHost}${port}/login?logged_out=true`;
          return;
        }
        window.location.href = '/login?logged_out=true';
      }
    }
  },
}));
