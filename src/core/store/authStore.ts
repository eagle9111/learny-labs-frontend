import { create } from 'zustand';
import { User } from '@/features/auth/interfaces/auth.interface';
import { authService } from '@/features/auth/services/auth.service';
import { useProjectStore } from '@/core/store/projectStore';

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
    // If the non-HttpOnly logged_in cookie isn't present, we know there are no valid tokens
    // so we skip the unnecessary API call completely.
    if (typeof document !== 'undefined' && !document.cookie.includes('logged_in=true')) {
      useProjectStore.getState().resetProjectState();
      set({ loading: false, user: null });
      return;
    }

    try {
      set({ loading: true });
      const data = await authService.getCurrentUser();
      set({ user: data, loading: false });
    } catch (error) {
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
      // Clear client-side cookie
      if (typeof document !== 'undefined') {
        document.cookie = "logged_in=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax; Secure";
      }
      useProjectStore.getState().resetProjectState();
      set({ user: null });
    }
  },
}));
