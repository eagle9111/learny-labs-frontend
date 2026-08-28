import { create } from 'zustand';
import { AdminUser } from '@/features/admin/interfaces/admin.interface';
import { adminAuthService } from '@/features/admin/services/adminAuth.service';
import { adminTokenStorage } from '@/core/apis/adminAuth.api';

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
    const token = adminTokenStorage.get();
    const hasCookie =
      typeof document !== 'undefined' &&
      document.cookie.includes('admin_logged_in=true');

    if (!token && !hasCookie) {
      set({ adminUser: null, loading: false });
      return;
    }

    try {
      set({ loading: true });
      const user = await adminAuthService.getCurrentAdmin();
      set({ adminUser: user, loading: false });
    } catch {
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
      if (typeof document !== 'undefined') {
        document.cookie =
          'admin_logged_in=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax; Secure';
        document.cookie =
          'logged_in=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax; Secure';
      }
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
