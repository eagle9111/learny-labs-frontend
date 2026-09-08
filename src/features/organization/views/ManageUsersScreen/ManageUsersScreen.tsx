'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Search,
  Copy,
  Edit2,
  Trash2,
  BarChart2,
  X,
  Plus,
  Eye,
  EyeOff,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Navbar } from '@/core/shared/components/Navbar/Navbar';
import { useOrgUsers } from '../../hooks/useOrgUsers';
import { OrgUserRole, OrgUserStatus } from '@/core/enums/org_user.enum';
import { OrgLimitRequestModal } from '../../components/OrgLimitRequestModal/OrgLimitRequestModal';
import { ManageUsersSkeleton } from '../../components/skeletons/ManageUsersSkeleton/ManageUsersSkeleton';
import styles from './ManageUsersScreen.module.css';

export const ManageUsersScreen: React.FC = () => {
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});
  const [isLimitModalOpen, setIsLimitModalOpen] = useState<boolean>(false);

  const togglePasswordVisibility = (userId: string) => {
    setVisiblePasswords((prev) => ({
      ...prev,
      [userId]: !prev[userId],
    }));
  };
  const {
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
  } = useOrgUsers();

  if (loading && users.length === 0) {
    return (
      <div className={styles.screenContainer}>
        <Navbar title="Manage Users" hideMenuOnDesktop={false} showProjectSelector={false} />
        <main className={styles.mainContent}>
          <ManageUsersSkeleton />
        </main>
      </div>
    );
  }

  return (
    <div className={styles.screenContainer}>
      <Navbar title="Manage Users" hideMenuOnDesktop={false} showProjectSelector={false} />

      <main className={styles.mainContent}>
        {/* Unified Top Header Bar */}
        <div className={styles.mediaUnifiedHeader}>
          <div className={styles.mediaHeaderTitleSection}>
            <div className={styles.mediaHeaderIconBadge}>
              <Users size={18} />
            </div>
            <div className={styles.mediaHeaderMeta}>
              <div className={styles.mediaHeaderHeadingRow}>
                <h3 className={styles.mediaHeaderHeading}>User Management</h3>
                <span className={styles.seatsCountBadge}>
                  {currentStudentsCount} / {maxStudents} Seats
                </span>
              </div>
              <span className={styles.mediaHeaderSubtext}>
                Manage student accounts, credentials, and classroom access
              </span>
            </div>
          </div>

          <div className={styles.headerActions}>
            <button
              type="button"
              className={styles.requestLimitBtn}
              onClick={() => setIsLimitModalOpen(true)}
              aria-label="Request higher student capacity limit"
            >
              <TrendingUp size={13} />
              <span>Request Seats</span>
            </button>

            <button
              type="button"
              className={styles.primaryAddBtn}
              onClick={openAddModal}
              disabled={currentStudentsCount >= maxStudents}
            >
              <Plus size={15} />
              <span>Add User</span>
            </button>
          </div>
        </div>

        {/* Controls */}
        <div className={styles.controlsRow}>
          <div className={styles.searchBox}>
            <Search size={14} className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.searchInput}
            />
          </div>

          <div className={styles.filterGroup}>
            <button
              type="button"
              className={`${styles.filterBtn} ${
                statusFilter === OrgUserStatus.ALL ? styles.filterBtnActive : ''
              }`}
              onClick={() => setStatusFilter(OrgUserStatus.ALL)}
            >
              All ({currentStudentsCount})
            </button>
            <button
              type="button"
              className={`${styles.filterBtn} ${
                statusFilter === OrgUserStatus.ACTIVE ? styles.filterBtnActive : ''
              }`}
              onClick={() => setStatusFilter(OrgUserStatus.ACTIVE)}
            >
              Active ({activeCount})
            </button>
            <button
              type="button"
              className={`${styles.filterBtn} ${
                statusFilter === OrgUserStatus.DISABLED ? styles.filterBtnActive : ''
              }`}
              onClick={() => setStatusFilter(OrgUserStatus.DISABLED)}
            >
              Disabled ({disabledCount})
            </button>
          </div>
        </div>

        {/* Table */}
        <div className={styles.tableWrapper}>
          <div className={styles.tableScroll}>
            {loading ? (
              <div className={styles.emptyState}>Loading users...</div>
            ) : error ? (
              <div className={styles.emptyState}>{error}</div>
            ) : users.length === 0 ? (
              <div className={styles.emptyState}>No users found.</div>
            ) : (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Password</th>
                    <th>Sessions</th>
                    <th>Study Time</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => {
                    const initial = (u.full_name || u.email || 'U').charAt(0).toUpperCase();
                    const isPassVisible = Boolean(visiblePasswords[u.id]);
                    return (
                      <tr
                        key={u.id}
                        className={`${styles.tableRow} ${
                          !u.is_active ? styles.tableRowDisabled : ''
                        }`}
                      >
                        <td>
                          <div className={styles.userCell}>
                            <div className={styles.userAvatar}>{initial}</div>
                            <div className={styles.userMeta}>
                              <span className={styles.userName}>
                                {u.full_name || 'Unnamed User'}
                              </span>
                              <span className={styles.userEmail}>
                                {u.email}
                                <button
                                  type="button"
                                  className={styles.copyBtn}
                                  onClick={() => copyToClipboard(u.email, 'Email')}
                                  title="Copy Email"
                                >
                                  <Copy size={11} />
                                </button>
                              </span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className={styles.passwordCell}>
                            <span className={isPassVisible ? '' : styles.passwordMasked}>
                              {isPassVisible ? (u.password || '••••••••') : '••••••••'}
                            </span>
                            {u.password ? (
                              <>
                                <button
                                  type="button"
                                  className={styles.passwordEyeBtn}
                                  onClick={() => togglePasswordVisibility(u.id)}
                                  title={isPassVisible ? 'Hide Password' : 'Show Password'}
                                >
                                  {isPassVisible ? <EyeOff size={13} /> : <Eye size={13} />}
                                </button>
                                <button
                                  type="button"
                                  className={styles.copyBtn}
                                  onClick={() => copyToClipboard(u.password || '', 'Password')}
                                  title="Copy Password"
                                >
                                  <Copy size={11} />
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                className={styles.setPasswordBtn}
                                onClick={() => openEditModal(u)}
                                title="Set Password"
                              >
                                Set
                              </button>
                            )}
                          </div>
                        </td>
                        <td>{u.total_sessions}</td>
                        <td>{u.total_study_minutes}m</td>
                        <td>
                          <div className={styles.statusWrapper}>
                            <label className={styles.switch}>
                              <input
                                type="checkbox"
                                checked={u.is_active}
                                onChange={() => handleToggleStatus(u)}
                              />
                              <span className={styles.slider} />
                            </label>
                            <span
                              className={`${styles.statusText} ${
                                u.is_active ? styles.statusTextActive : ''
                              }`}
                            >
                              {u.is_active ? 'Active' : 'Disabled'}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className={styles.actionsRow}>
                            <Link
                              href={`/analytics?student=${u.id}`}
                              className={styles.actionBtn}
                              title="Analytics"
                            >
                              <BarChart2 size={13} />
                            </Link>
                            <button
                              type="button"
                              className={styles.actionBtn}
                              onClick={() => openEditModal(u)}
                              title="Edit"
                            >
                              <Edit2 size={13} />
                            </button>
                            <button
                              type="button"
                              className={`${styles.actionBtn} ${styles.deleteBtn}`}
                              onClick={() => openDeleteModal(u)}
                              title="Delete"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </main>

      {/* ADD USER MODAL */}
      {isAddModalOpen && (
        <div className={styles.modalOverlay} onClick={closeAddModal}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>Add Student</h2>
              <button type="button" className={styles.closeBtn} onClick={closeAddModal}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreateUser}>
              <div className={styles.modalBody}>
                {formError && <div className={styles.errorText}>{formError}</div>}

                <div className={styles.formGroup}>
                  <label>Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Full name"
                    value={addForm.full_name}
                    onChange={(e) => setAddForm({ ...addForm, full_name: e.target.value })}
                    className={styles.input}
                    maxLength={100}
                    autoFocus
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Username</label>
                  <input
                    type="text"
                    required
                    placeholder="username"
                    value={addForm.username}
                    onChange={(e) => setAddForm({ ...addForm, username: e.target.value })}
                    className={styles.input}
                    maxLength={30}
                  />
                  <span className={styles.inputHint}>
                    Login: {addForm.username ? `${addForm.username.trim().toLowerCase()}+${orgSlug}@learny-labs.com` : `username+${orgSlug}@learny-labs.com`}
                  </span>
                </div>

                <div className={styles.formGroup}>
                  <label>
                    <span>Password</span>
                    <button
                      type="button"
                      className={styles.generateBtn}
                      onClick={() =>
                        setAddForm({ ...addForm, password: generateRandomPassword() })
                      }
                    >
                      Generate
                    </button>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Password"
                    value={addForm.password}
                    onChange={(e) => setAddForm({ ...addForm, password: e.target.value })}
                    className={styles.input}
                    maxLength={128}
                  />
                </div>
              </div>

              <div className={styles.modalFooter}>
                <button type="button" className={styles.cancelBtn} onClick={closeAddModal}>
                  Cancel
                </button>
                <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
                  {isSubmitting ? 'Creating...' : 'Create Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {isEditModalOpen && selectedUser && (
        <div className={styles.modalOverlay} onClick={closeEditModal}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>Edit Student</h2>
              <button type="button" className={styles.closeBtn} onClick={closeEditModal}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleUpdateUser}>
              <div className={styles.modalBody}>
                {formError && <div className={styles.errorText}>{formError}</div>}

                <div className={styles.formGroup}>
                  <label>Email</label>
                  <input
                    type="text"
                    disabled
                    value={selectedUser.email}
                    className={styles.input}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Full Name</label>
                  <input
                    type="text"
                    required
                    value={editForm.full_name}
                    onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
                    className={styles.input}
                    maxLength={100}
                    autoFocus
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>
                    <span>Password</span>
                    <button
                      type="button"
                      className={styles.generateBtn}
                      onClick={() =>
                        setEditForm({ ...editForm, password: generateRandomPassword() })
                      }
                    >
                      Generate New
                    </button>
                  </label>
                  <input
                    type="text"
                    placeholder={selectedUser.password ? `Current: ${selectedUser.password}` : 'Leave blank to keep current'}
                    value={editForm.password}
                    onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                    className={styles.input}
                    maxLength={128}
                  />
                  {selectedUser.password && (
                    <span className={styles.inputHint}>
                      Current password: <strong>{selectedUser.password}</strong>
                    </span>
                  )}
                </div>
              </div>

              <div className={styles.modalFooter}>
                <button type="button" className={styles.cancelBtn} onClick={closeEditModal}>
                  Cancel
                </button>
                <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREDENTIALS MODAL */}
      {isCredentialsModalOpen && lastCreatedCredentials && (
        <div className={styles.modalOverlay} onClick={closeCredentialsModal}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>User Created</h2>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={closeCredentialsModal}
              >
                <X size={16} />
              </button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.credsBox}>
                <div className={styles.credsRow}>
                  <span className={styles.credsLabel}>Name:</span>
                  <span className={styles.credsVal}>{lastCreatedCredentials.fullName}</span>
                </div>
                <div className={styles.credsRow}>
                  <span className={styles.credsLabel}>Email:</span>
                  <span className={styles.credsVal}>{lastCreatedCredentials.email}</span>
                </div>
                <div className={styles.credsRow}>
                  <span className={styles.credsLabel}>Password:</span>
                  <span className={styles.credsVal}>{lastCreatedCredentials.password}</span>
                </div>
              </div>
            </div>
            <div className={styles.modalFooter}>
              <button
                type="button"
                className={styles.submitBtn}
                onClick={() =>
                  copyToClipboard(
                    `Email: ${lastCreatedCredentials.email}\nPassword: ${lastCreatedCredentials.password}`,
                    'Credentials'
                  )
                }
              >
                Copy
              </button>
              <button
                type="button"
                className={styles.cancelBtn}
                onClick={closeCredentialsModal}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {isDeleteModalOpen && selectedUser && (
        <div className={styles.modalOverlay} onClick={closeDeleteModal}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>Delete User</h2>
              <button type="button" className={styles.closeBtn} onClick={closeDeleteModal}>
                <X size={16} />
              </button>
            </div>
            <div className={styles.modalBody}>
              <p className={styles.deleteConfirmText}>
                Are you sure you want to delete <strong>{selectedUser.full_name || selectedUser.email}</strong>? All their data will be permanently removed.
              </p>
            </div>
            <div className={styles.modalFooter}>
              <button type="button" className={styles.cancelBtn} onClick={closeDeleteModal}>
                Cancel
              </button>
              <button
                type="button"
                className={styles.submitBtn}
                onClick={handleDeleteUser}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REQUEST LIMIT MODAL */}
      <OrgLimitRequestModal
        isOpen={isLimitModalOpen}
        onClose={() => setIsLimitModalOpen(false)}
        currentLimit={maxStudents}
        currentStudentsCount={currentStudentsCount}
      />
    </div>
  );
};
