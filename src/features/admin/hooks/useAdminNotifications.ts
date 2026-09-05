import { useState, useEffect, useCallback } from 'react';
import { adminNotificationService } from '../services/adminNotification.service';
import {
  AdminNotificationItem,
  AdminNotificationReplyRequest,
  AdminSentNotificationItem,
} from '../interfaces/adminNotification.interface';

export const useAdminNotifications = () => {
  const [activeTab, setActiveTab] = useState<'inbox' | 'sent'>('inbox');

  // Inbox state (received messages)
  const [notifications, setNotifications] = useState<AdminNotificationItem[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [page, setPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Sent notifications state (announcements & broadcasts posted by admin)
  const [sentNotifications, setSentNotifications] = useState<AdminSentNotificationItem[]>([]);
  const [sentTotal, setSentTotal] = useState<number>(0);
  const [sentTotalPages, setSentTotalPages] = useState<number>(1);
  const [sentPage, setSentPage] = useState<number>(1);
  const [sentLoading, setSentLoading] = useState<boolean>(false);
  const [sentError, setSentError] = useState<string | null>(null);

  const [selectedNotification, setSelectedNotification] = useState<AdminNotificationItem | null>(
    null
  );
  const [selectedSentNotification, setSelectedSentNotification] =
    useState<AdminSentNotificationItem | null>(null);

  const [isReplyModalOpen, setIsReplyModalOpen] = useState<boolean>(false);
  const [isSendMessageModalOpen, setIsSendMessageModalOpen] = useState<boolean>(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [actionLoading, setActionLoading] = useState<boolean>(false);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminNotificationService.fetchNotifications({
        page,
        page_size: 20,
      });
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

  const fetchSentNotifications = useCallback(async () => {
    setSentLoading(true);
    setSentError(null);
    try {
      const data = await adminNotificationService.fetchSentNotifications({
        page: sentPage,
        page_size: 20,
      });
      setSentNotifications(data.items);
      setSentTotal(data.total);
      setSentTotalPages(data.total_pages);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to fetch sent notifications';
      setSentError(message);
    } finally {
      setSentLoading(false);
    }
  }, [sentPage]);

  useEffect(() => {
    if (activeTab === 'inbox') {
      fetchNotifications();
    } else {
      fetchSentNotifications();
    }
  }, [activeTab, fetchNotifications, fetchSentNotifications]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  const handleSentPageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= sentTotalPages) {
      setSentPage(newPage);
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

  const handleOpenEdit = (item: AdminSentNotificationItem) => {
    setSelectedSentNotification(item);
    setIsEditModalOpen(true);
  };

  const handleCloseEdit = () => {
    setSelectedSentNotification(null);
    setIsEditModalOpen(false);
  };

  const handleSaveEdit = async (id: string, title: string, message: string) => {
    setActionLoading(true);
    try {
      const updated = await adminNotificationService.updateSentNotification(id, {
        title,
        message,
      });
      setSentNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, title: updated.title, message: updated.message } : n))
      );
      setIsEditModalOpen(false);
      setSelectedSentNotification(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update notification';
      throw new Error(msg);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteSent = async (notificationId: string) => {
    try {
      await adminNotificationService.deleteNotification(notificationId);
      setSentNotifications((prev) => prev.filter((n) => n.id !== notificationId));
      setSentTotal((prev) => Math.max(0, prev - 1));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to delete notification';
      setSentError(message);
    }
  };

  const handleRefreshCurrent = () => {
    if (activeTab === 'inbox') {
      fetchNotifications();
    } else {
      fetchSentNotifications();
    }
  };

  return {
    activeTab,
    setActiveTab,
    // Inbox
    notifications,
    total,
    totalPages,
    page,
    loading,
    error,
    selectedNotification,
    isReplyModalOpen,
    handlePageChange,
    handleOpenReply,
    handleCloseReply,
    handleSendReply,
    handleDelete,
    // Sent
    sentNotifications,
    sentTotal,
    sentTotalPages,
    sentPage,
    sentLoading,
    sentError,
    selectedSentNotification,
    isEditModalOpen,
    handleSentPageChange,
    handleOpenEdit,
    handleCloseEdit,
    handleSaveEdit,
    handleDeleteSent,
    // Modals & General
    isSendMessageModalOpen,
    setIsSendMessageModalOpen,
    actionLoading,
    fetchNotifications,
    fetchSentNotifications,
    handleRefreshCurrent,
  };
};
