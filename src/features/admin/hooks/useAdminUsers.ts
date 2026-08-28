import { useState, useEffect, useCallback, ChangeEvent } from 'react';
import { adminUserService } from '../services/adminUser.service';
import {
  AdminUserListItem,
  AdminUserDetails,
  AdminUserStatusFilter,
  AdminUserAccountTypeFilter,
} from '../interfaces/admin.interface';
import { showAlert } from '@/core/shared/alert';
import { useConfirmDialogStore } from '@/core/store/confirmDialogStore';

export const useAdminUsers = () => {
  const confirm = useConfirmDialogStore((state) => state.confirm);

  const [users, setUsers] = useState<AdminUserListItem[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [pageSize] = useState<number>(10);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [search, setSearch] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<AdminUserStatusFilter>(
    AdminUserStatusFilter.ALL
  );
  const [accountTypeFilter, setAccountTypeFilter] =
    useState<AdminUserAccountTypeFilter>(AdminUserAccountTypeFilter.ALL);

  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // View Details Modal State
  const [selectedUserDetails, setSelectedUserDetails] =
    useState<AdminUserDetails | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState<boolean>(false);
  const [detailsLoading, setDetailsLoading] = useState<boolean>(false);

  // Handle Search Debouncing
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(handler);
  }, [search]);

  // Fetch Users
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminUserService.getUsers({
        search: debouncedSearch,
        status: statusFilter,
        account_type: accountTypeFilter,
        page,
        page_size: pageSize,
      });
      setUsers(res.items);
      setTotal(res.total);
      setTotalPages(res.total_pages);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load users.';
      showAlert.error(msg);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, accountTypeFilter, page, pageSize]);

  useEffect(() => {
    let isMounted = true;

    adminUserService
      .getUsers({
        search: debouncedSearch,
        status: statusFilter,
        account_type: accountTypeFilter,
        page,
        page_size: pageSize,
      })
      .then((res) => {
        if (isMounted) {
          setUsers(res.items);
          setTotal(res.total);
          setTotalPages(res.total_pages);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (isMounted) {
          const msg = err instanceof Error ? err.message : 'Failed to load users.';
          showAlert.error(msg);
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [debouncedSearch, statusFilter, accountTypeFilter, page, pageSize]);

  // Handlers for Filters
  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  };

  const handleStatusFilterChange = (status: AdminUserStatusFilter) => {
    setStatusFilter(status);
    setPage(1);
  };

  const handleAccountTypeFilterChange = (type: AdminUserAccountTypeFilter) => {
    setAccountTypeFilter(type);
    setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  // Toggle user active status
  const handleToggleStatus = async (user: AdminUserListItem) => {
    const targetStatus = !user.is_active;
    const actionName = targetStatus ? 'Enable' : 'Disable';

    const confirmed = await confirm({
      title: `${actionName} User Account`,
      message: `Are you sure you want to ${actionName.toLowerCase()} access for ${
        user.email
      }?`,
      confirmText: actionName,
      cancelText: 'Cancel',
      isDestructive: !targetStatus,
    });

    if (!confirmed) return;

    try {
      setActionLoadingId(user.id);
      await adminUserService.setUserStatus(user.id, targetStatus);
      showAlert.success(
        `User ${user.email} is now ${targetStatus ? 'Active' : 'Disabled'}.`
      );
      // Optimistically update list
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, is_active: targetStatus } : u))
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update user status.';
      showAlert.error(msg);
    } finally {
      setActionLoadingId(null);
    }
  };

  // View User Details Modal
  const handleOpenDetails = async (userId: string) => {
    setIsDetailsModalOpen(true);
    setDetailsLoading(true);
    setSelectedUserDetails(null);

    try {
      const details = await adminUserService.getUserDetails(userId);
      setSelectedUserDetails(details);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load user details.';
      showAlert.error(msg);
      setIsDetailsModalOpen(false);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleCloseDetails = () => {
    setIsDetailsModalOpen(false);
    setSelectedUserDetails(null);
  };

  // Delete User
  const handleDeleteUser = async (user: AdminUserListItem) => {
    const confirmed = await confirm({
      title: 'Delete User Account',
      message: `Are you sure you want to permanently delete ${user.email}? All associated sessions, projects, and learning history will be deleted. This cannot be undone.`,
      confirmText: 'Delete User',
      cancelText: 'Cancel',
      isDestructive: true,
    });

    if (!confirmed) return;

    try {
      setActionLoadingId(user.id);
      await adminUserService.deleteUser(user.id);
      showAlert.success(`User ${user.email} was permanently deleted.`);
      setUsers((prev) => prev.filter((u) => u.id !== user.id));
      setTotal((prev) => Math.max(0, prev - 1));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete user.';
      showAlert.error(msg);
    } finally {
      setActionLoadingId(null);
    }
  };

  return {
    users,
    total,
    page,
    totalPages,
    search,
    statusFilter,
    accountTypeFilter,
    loading,
    actionLoadingId,
    selectedUserDetails,
    isDetailsModalOpen,
    detailsLoading,
    handleSearchChange,
    handleStatusFilterChange,
    handleAccountTypeFilterChange,
    handlePageChange,
    handleToggleStatus,
    handleOpenDetails,
    handleCloseDetails,
    handleDeleteUser,
    refreshUsers: fetchUsers,
  };
};
