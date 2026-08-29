import { create } from 'zustand';
import { User } from '@/features/auth/interfaces/auth.interface';
import { authService } from '@/features/auth/services/auth.service';
import { useProjectStore } from '@/core/store/projectStore';
import { clearCookie } from '@/core/utils/cookieUtils';

import { userTokenStorage } from '@/core/utils/tokenStorage';

interface AuthState {
  user: User | null;
  loading: boolean;
  fetchUser: () => Promise<void>;
  syncSession: (refreshToken: string) => Promise<void>;
  logoutUser: () => Promise<void>;
  setUser: (user: User | null) => void;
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
    try {
      set({ loading: true });
      const data = await authService.getCurrentUser();
      set({ user: data, loading: false });
    } catch (error) {
      console.warn(`[AUTH STORE DEBUG] fetchUser failed:`, error);
      // Clear the logged_in cookie so AuthInitializer won't retry on next render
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
      set({ user: null });
    }
  },
}));
