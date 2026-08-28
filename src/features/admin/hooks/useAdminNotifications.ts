import { useState, useEffect, useCallback } from 'react';
import { adminNotificationService } from '../services/adminNotification.service';
import {
  AdminNotificationItem,
  AdminNotificationReplyRequest,
} from '../interfaces/adminNotification.interface';

export const useAdminNotifications = () => {
  const [notifications, setNotifications] = useState<AdminNotificationItem[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [page, setPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedNotification, setSelectedNotification] = useState<AdminNotificationItem | null>(
    null
  );
  const [isReplyModalOpen, setIsReplyModalOpen] = useState<boolean>(false);
  const [isSendMessageModalOpen, setIsSendMessageModalOpen] = useState<boolean>(false);
  const [actionLoading, setActionLoading] = useState<boolean>(false);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminNotificationService.fetchNotifications({
        page,
        page_size: 20,
      });
      // Filter out any replied items to be 100% sure only pending unreplied messages show
      const unrepliedItems = data.items.filter((item) => !item.admin_reply);
      setNotifications(unrepliedItems);
      setTotal(unrepliedItems.length);
      setTotalPages(data.total_pages);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to fetch notifications';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  const handleOpenReply = async (item: AdminNotificationItem) => {
    setSelectedNotification(item);
    setIsReplyModalOpen(true);
    if (!item.is_read_by_admin) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, is_read_by_admin: true } : n))
      );
      try {
        await adminNotificationService.fetchNotificationDetails(item.id);
      } catch {
        // detail fetch silently handled
      }
    }
  };

  const handleCloseReply = () => {
    setSelectedNotification(null);
    setIsReplyModalOpen(false);
  };

  const handleSendReply = async (
    replyPayload: AdminNotificationReplyRequest
  ): Promise<boolean> => {
    if (!selectedNotification) return false;
    setActionLoading(true);
    try {
      await adminNotificationService.replyNotification(
        selectedNotification.id,
        replyPayload
      );
      // Once replied, immediately remove it from the admin pending inbox
      setNotifications((prev) => prev.filter((n) => n.id !== selectedNotification.id));
      setTotal((prev) => Math.max(0, prev - 1));
      setIsReplyModalOpen(false);
      setSelectedNotification(null);
      return true;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to send reply';
      throw new Error(message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (notificationId: string) => {
    try {
      await adminNotificationService.deleteNotification(notificationId);
      setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
      setTotal((prev) => Math.max(0, prev - 1));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to delete notification';
      setError(message);
    }
  };

  return {
    notifications,
    total,
    totalPages,
    page,
    loading,
    error,
    selectedNotification,
    isReplyModalOpen,
    isSendMessageModalOpen,
    setIsSendMessageModalOpen,
    actionLoading,
    fetchNotifications,
    handlePageChange,
    handleOpenReply,
    handleCloseReply,
    handleSendReply,
    handleDelete,
  };
};
