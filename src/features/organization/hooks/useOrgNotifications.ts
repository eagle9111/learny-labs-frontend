import { useState, useEffect, useCallback } from 'react';
import { orgNotificationService } from '../services/orgNotification.service';
import { UserInboxItem } from '../interfaces/orgNotification.interface';
import { useNotificationStore } from '@/core/store/notificationStore';

export const useOrgNotifications = () => {
  const [notifications, setNotifications] = useState<UserInboxItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInbox = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await orgNotificationService.fetchInbox();
      setNotifications(data.items);
      useNotificationStore.getState().setUnreadCount(data.unread_count ?? 0);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load notifications';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInbox();
  }, [fetchInbox]);

  const markAsRead = useCallback(async (id: string) => {
    try {
      await orgNotificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      useNotificationStore.getState().setUnreadCount(
        Math.max(0, useNotificationStore.getState().unreadCount - 1)
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to mark as read';
      console.error(msg);
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      await orgNotificationService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      useNotificationStore.getState().setUnreadCount(0);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to mark all as read';
      console.error(msg);
    }
  }, []);

  const deleteNotification = useCallback(
    async (id: string) => {
      try {
        const itemToDelete = notifications.find((n) => n.id === id);
        await orgNotificationService.deleteNotification(id);
        setNotifications((prev) => prev.filter((n) => n.id !== id));
        if (itemToDelete && !itemToDelete.is_read) {
          useNotificationStore.getState().setUnreadCount(
            Math.max(0, useNotificationStore.getState().unreadCount - 1)
          );
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Failed to delete notification';
        setError(msg);
      }
    },
    [notifications]
  );

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return {
    notifications,
    unreadCount,
    loading,
    error,
    refresh: fetchInbox,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  };
};
