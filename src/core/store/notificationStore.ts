import { create } from 'zustand';
import { orgNotificationService } from '@/features/organization/services/orgNotification.service';

interface NotificationState {
  unreadCount: number;
  isLoading: boolean;
  setUnreadCount: (count: number) => void;
  fetchUnreadCount: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  resetNotificationState: () => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  unreadCount: 0,
  isLoading: false,

  setUnreadCount: (count: number) => set({ unreadCount: Math.max(0, count) }),

  fetchUnreadCount: async () => {
    try {
      set({ isLoading: true });
      const res = await orgNotificationService.fetchUnreadCount();
      set({ unreadCount: Math.max(0, res.unread_count), isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  markAsRead: async (id: string) => {
    try {
      await orgNotificationService.markAsRead(id);
      set((state) => ({ unreadCount: Math.max(0, state.unreadCount - 1) }));
    } catch {
      // ignore
    }
  },

  markAllAsRead: async () => {
    try {
      await orgNotificationService.markAllAsRead();
      set({ unreadCount: 0 });
    } catch {
      // ignore
    }
  },

  resetNotificationState: () => set({ unreadCount: 0, isLoading: false }),
}));
