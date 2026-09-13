import { create } from 'zustand';
import { AdminUser } from '@/features/admin/interfaces/admin.interface';
import { adminAuthService } from '@/features/admin/services/adminAuth.service';
import { adminTokenStorage } from '@/core/apis/adminAuth.api';
import { clearCookie } from '@/core/utils/cookieUtils';

interface AdminAuthState {
  adminUser: AdminUser | null;
  loading: boolean;
  setAdminUser: (user: AdminUser | null) => void;
  fetchAdminUser: () => Promise<void>;
  logoutAdmin: () => Promise<void>;
}

export const useAdminAuthStore = create<AdminAuthState>((set) => ({
  adminUser: null,
  loading: true,

  setAdminUser: (user) => set({ adminUser: user, loading: false }),

  fetchAdminUser: async () => {
    let token = adminTokenStorage.get();
    const hasCookie =
      typeof document !== 'undefined' &&
      document.cookie.includes('admin_logged_in=true');

    if (!token && !hasCookie) {
      set({ adminUser: null, loading: false });
      return;
    }

    try {
      set({ loading: true });

      if (!token && hasCookie) {
        try {
          const refreshRes = await adminAuthService.refresh();
          if (refreshRes?.access_token) {
            token = refreshRes.access_token;
          }
        } catch {
          // Continue to attempt getCurrentAdmin or catch block
        }
      }

      const user = await adminAuthService.getCurrentAdmin();
      set({ adminUser: user, loading: false });
    } catch {
      // Fallback: try refresh once if initial fetch failed
      if (hasCookie) {
        try {
          const refreshRes = await adminAuthService.refresh();
          if (refreshRes?.access_token) {
            const user = await adminAuthService.getCurrentAdmin();
            set({ adminUser: user, loading: false });
            return;
          }
        } catch {}
      }

      adminTokenStorage.remove();
      set({ adminUser: null, loading: false });
    }
  },

  logoutAdmin: async () => {
    try {
      await adminAuthService.logout();
    } catch (err) {
      console.error('Admin logout failed', err);
    } finally {
      adminTokenStorage.remove();
      clearCookie('admin_logged_in');
      clearCookie('logged_in');
      set({ adminUser: null, loading: false });

      const isSubdomain =
        typeof window !== 'undefined' &&
        (window.location.hostname.startsWith('admin.') ||
          window.location.hostname.startsWith('admin:'));

      if (typeof window !== 'undefined') {
        window.location.href = isSubdomain ? '/login' : '/admin/login';
      }
    }
  },
}));
