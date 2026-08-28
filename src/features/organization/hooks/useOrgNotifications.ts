import { useState, useEffect, useCallback } from 'react';
import { orgNotificationService } from '../services/orgNotification.service';
import { UserInboxItem } from '../interfaces/orgNotification.interface';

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

  const deleteNotification = useCallback(async (id: string) => {
    try {
      await orgNotificationService.deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete notification';
      setError(msg);
    }
  }, []);

  return {
    notifications,
    loading,
    error,
    refresh: fetchInbox,
    deleteNotification,
  };
};
