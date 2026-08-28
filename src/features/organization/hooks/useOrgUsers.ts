import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/core/store/authStore';
import {
  organizationApi,
  type OrgUserItem,
  type CreateOrgUserPayload,
  type UpdateOrgUserPayload,
} from '@/core/apis/organization.api';
import { OrgUserRole, OrgUserStatus } from '@/core/enums/org_user.enum';
import { showAlert } from '@/core/shared/alert';

export interface CreatedCredentials {
  fullName: string;
  email: string;
  username: string;
  password: string;
}

export const useOrgUsers = () => {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const orgSlug = user?.organization?.org_email_slug || '';

  useEffect(() => {
    if (user && user.role !== 'org_owner') {
      router.replace('/');
    }
  }, [user, router]);

  const [users, setUsers] = useState<OrgUserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Counts
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrgUserStatus>(OrgUserStatus.ALL);
  const [maxStudents, setMaxStudents] = useState(50);
  const [currentStudentsCount, setCurrentStudentsCount] = useState(0);
  const [activeCount, setActiveCount] = useState(0);
  const [disabledCount, setDisabledCount] = useState(0);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isCredentialsModalOpen, setIsCredentialsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<OrgUserItem | null>(null);
  const [lastCreatedCredentials, setLastCreatedCredentials] = useState<CreatedCredentials | null>(null);

  // Form State - Add
  const [addForm, setAddForm] = useState<CreateOrgUserPayload>({
    full_name: '',
    username: '',
    password: '',
    role: OrgUserRole.STUDENT,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Form State - Edit
  const [editForm, setEditForm] = useState<UpdateOrgUserPayload>({
    full_name: '',
    role: OrgUserRole.STUDENT,
    password: '',
  });

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await organizationApi.getUsers({
        search: searchQuery,
        status: statusFilter,
      });
      setUsers(res.users);
      setMaxStudents(res.max_students);
      setCurrentStudentsCount(res.current_students_count);
      setActiveCount(res.active_count);
      setDisabledCount(res.disabled_count);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load organization users';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Generate a random secure readable password
  const generateRandomPassword = (): string => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
    let pwd = '';
    for (let i = 0; i < 10; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pwd;
  };

  const openAddModal = () => {
    setAddForm({
      full_name: '',
      username: '',
      password: generateRandomPassword(),
      role: OrgUserRole.STUDENT,
    });
    setFormError(null);
    setIsAddModalOpen(true);
  };

  const closeAddModal = () => {
    setIsAddModalOpen(false);
    setFormError(null);
  };

  const openEditModal = (u: OrgUserItem) => {
    setSelectedUser(u);
    setEditForm({
      full_name: u.full_name || '',
      role: u.role,
      password: '',
    });
    setFormError(null);
    setIsEditModalOpen(true);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setSelectedUser(null);
    setFormError(null);
  };

  const openDeleteModal = (u: OrgUserItem) => {
    setSelectedUser(u);
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setSelectedUser(null);
  };

  const closeCredentialsModal = () => {
    setIsCredentialsModalOpen(false);
    setLastCreatedCredentials(null);
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addForm.full_name.trim()) {
      setFormError('Please enter full name');
      return;
    }
    if (!addForm.username.trim()) {
      setFormError('Please enter username');
      return;
    }
    if (!addForm.password || addForm.password.length < 8) {
      setFormError('Password must be at least 8 characters');
      return;
    }

    try {
      setIsSubmitting(true);
      setFormError(null);

      const created = await organizationApi.createUser({
        full_name: addForm.full_name.trim(),
        username: addForm.username.trim().toLowerCase(),
        password: addForm.password,
        role: addForm.role,
      });

      const creds: CreatedCredentials = {
        fullName: created.full_name || addForm.full_name,
        email: created.email,
        username: addForm.username.trim().toLowerCase(),
        password: addForm.password,
      };

      setLastCreatedCredentials(creds);
      setIsAddModalOpen(false);
      setIsCredentialsModalOpen(true);
      showAlert.success(`Student ${created.full_name || created.email} created successfully`);
      fetchUsers();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create student account';
      setFormError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    try {
      setIsSubmitting(true);
      setFormError(null);

      const payload: UpdateOrgUserPayload = {
        full_name: editForm.full_name?.trim() || undefined,
        role: editForm.role,
        password: editForm.password?.trim() ? editForm.password.trim() : undefined,
      };

      await organizationApi.updateUser(selectedUser.id, payload);
      showAlert.success('Student account updated successfully');
      closeEditModal();
      fetchUsers();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update user';
      setFormError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (targetUser: OrgUserItem) => {
    const nextStatus = !targetUser.is_active;
    try {
      // Optimistic update
      setUsers((prev) =>
        prev.map((u) => (u.id === targetUser.id ? { ...u, is_active: nextStatus } : u))
      );
      await organizationApi.toggleUserStatus(targetUser.id, nextStatus);
      showAlert.success(
        `Account ${targetUser.full_name || targetUser.email} ${nextStatus ? 'enabled' : 'disabled'}`
      );
      fetchUsers();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to change status';
      showAlert.error(msg);
      fetchUsers();
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;

    try {
      setIsSubmitting(true);
      await organizationApi.deleteUser(selectedUser.id);
      showAlert.success(`User ${selectedUser.full_name || selectedUser.email} deleted`);
      closeDeleteModal();
      fetchUsers();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete user';
      showAlert.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = async (text: string, label: string = 'Credentials') => {
    try {
      await navigator.clipboard.writeText(text);
      showAlert.success(`${label} copied to clipboard`);
    } catch {
      showAlert.error('Could not copy to clipboard');
    }
  };

  return {
    users,
    loading,
    error,
    orgSlug,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    maxStudents,
    currentStudentsCount,
    activeCount,
    disabledCount,
    isAddModalOpen,
    openAddModal,
    closeAddModal,
    isEditModalOpen,
    openEditModal,
    closeEditModal,
    isDeleteModalOpen,
    openDeleteModal,
    closeDeleteModal,
    isCredentialsModalOpen,
    closeCredentialsModal,
    selectedUser,
    lastCreatedCredentials,
    addForm,
    setAddForm,
    editForm,
    setEditForm,
    isSubmitting,
    formError,
    generateRandomPassword,
    handleCreateUser,
    handleUpdateUser,
    handleToggleStatus,
    handleDeleteUser,
    copyToClipboard,
    refreshUsers: fetchUsers,
  };
};
