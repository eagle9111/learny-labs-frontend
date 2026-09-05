'use client';

import React from 'react';
import {
  Search,
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  HelpCircle,
  Coins,
  User as UserIcon,
} from 'lucide-react';
import { useAdminUsers } from '../../hooks/useAdminUsers';
import { AdminUserDetailsModal } from '../AdminUserDetailsModal/AdminUserDetailsModal';
import {
  AdminUserStatusFilter,
} from '../../interfaces/admin.interface';
import styles from './AdminUserTable.module.css';

export const AdminUserTable: React.FC = () => {
  const {
    users,
    total,
    page,
    totalPages,
    search,
    statusFilter,
    loading,
    actionLoadingId,
    selectedUserDetails,
    isDetailsModalOpen,
    detailsLoading,
    handleSearchChange,
    handleStatusFilterChange,
    handlePageChange,
    handleToggleStatus,
    handleOpenDetails,
    handleCloseDetails,
    handleDeleteUser,
  } = useAdminUsers();

  return (
    <div className={styles.tableContainer}>
      <div className={styles.tableHeader}>
        <div className={styles.headerTitleGroup}>
          <h2 className={styles.tableTitle}>Personal User Management</h2>
          <span className={styles.tableSubtitle}>
            Manage, inspect, and toggle individual personal accounts ({total} total)
          </span>
        </div>

        {/* Filter Controls */}
        <div className={styles.controlsRow}>
          {/* Search Input */}
          <div className={styles.searchWrapper}>
            <Search size={15} className={styles.searchIcon} />
            <input
              type="text"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search by name or email..."
              className={styles.searchInput}
            />
          </div>

          {/* Status Filter Tabs */}
          <div className={styles.statusTabs}>
            <button
              type="button"
              className={`${styles.statusTab} ${
                statusFilter === AdminUserStatusFilter.ALL ? styles.statusTabActive : ''
              }`}
              onClick={() => handleStatusFilterChange(AdminUserStatusFilter.ALL)}
            >
              All
            </button>
            <button
              type="button"
              className={`${styles.statusTab} ${
                statusFilter === AdminUserStatusFilter.ACTIVE ? styles.statusTabActive : ''
              }`}
              onClick={() => handleStatusFilterChange(AdminUserStatusFilter.ACTIVE)}
            >
              Active
            </button>
            <button
              type="button"
              className={`${styles.statusTab} ${
                statusFilter === AdminUserStatusFilter.BLOCKED ? styles.statusTabActive : ''
              }`}
              onClick={() => handleStatusFilterChange(AdminUserStatusFilter.BLOCKED)}
            >
              Blocked
            </button>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.th}>User</th>
              <th className={styles.th}>Activity</th>
              <th className={styles.th}>Status</th>
              <th className={`${styles.th} ${styles.thRight}`}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={idx} className={styles.skeletonRow}>
                  <td colSpan={4}>
                    <div className={styles.skeletonBar} />
                  </td>
                </tr>
              ))
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={4} className={styles.emptyState}>
                  <UserIcon size={28} className={styles.emptyIcon} />
                  <p>No personal accounts found matching your search.</p>
                </td>
              </tr>
            ) : (
              users.map((user) => {
                const isProcessing = actionLoadingId === user.id;

                return (
                  <tr key={user.id} className={styles.row}>
                    {/* User Column */}
                    <td>
                      <div className={styles.userCell}>
                        <div className={styles.avatar}>
                          {user.pic ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={user.pic} alt={user.full_name || user.email} />
                          ) : (
                            <span>
                              {(user.full_name || user.email).charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className={styles.userInfo}>
                          <span className={styles.userName}>
                            {user.full_name || 'No Name'}
                          </span>
                          <span className={styles.userEmail}>{user.email}</span>
                        </div>
                      </div>
                    </td>

                    {/* Activity Column */}
                    <td>
                      <div className={styles.activityCell}>
                        <span className={styles.activityBadge} title="Sessions created">
                          <GraduationCap size={12} /> {user.sessions_count}
                        </span>
                        <span className={styles.activityBadge} title="Quizzes taken">
                          <HelpCircle size={12} /> {user.quizzes_count}
                        </span>
                        <span
                          className={styles.tokenBadge}
                          title={`Total Token Spend: ${(user.total_tokens_consumed || 0).toLocaleString()} (Today: ${(user.daily_tokens_consumed_today || 0).toLocaleString()})`}
                        >
                          <Coins size={12} /> {(user.total_tokens_consumed || 0).toLocaleString()}
                        </span>
                      </div>
                    </td>

                    {/* Status Toggle Switch */}
                    <td>
                      <div className={styles.statusCell}>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={user.is_active}
                          disabled={isProcessing}
                          onClick={() => handleToggleStatus(user)}
                          className={`${styles.switch} ${
                            user.is_active ? styles.switchActive : ''
                          }`}
                          title={`Click to ${user.is_active ? 'disable' : 'enable'} user`}
                        >
                          <span className={styles.switchSlider} />
                        </button>
                        <span
                          className={`${styles.statusLabel} ${
                            user.is_active
                              ? styles.statusLabelActive
                              : styles.statusLabelDisabled
                          }`}
                        >
                          {user.is_active ? 'Active' : 'Blocked'}
                        </span>
                      </div>
                    </td>

                    {/* Actions Column */}
                    <td>
                      <div className={styles.actionsCell}>
                        <button
                          type="button"
                          onClick={() => handleOpenDetails(user.id)}
                          className={styles.actionBtn}
                          title="View user details"
                          aria-label="View user details"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(user)}
                          disabled={isProcessing}
                          className={`${styles.actionBtn} ${styles.actionBtnDanger}`}
                          title="Delete user"
                          aria-label="Delete user"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {!loading && totalPages > 1 && (
        <div className={styles.paginationFooter}>
          <span className={styles.paginationInfo}>
            Showing {(page - 1) * 10 + 1} to {Math.min(page * 10, total)} of {total} personal accounts
          </span>
          <div className={styles.paginationButtons}>
            <button
              type="button"
              onClick={() => handlePageChange(page - 1)}
              disabled={page <= 1}
              className={styles.pageBtn}
            >
              <ChevronLeft size={14} />
              <span>Previous</span>
            </button>
            <span className={styles.pageIndicator}>
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => handlePageChange(page + 1)}
              disabled={page >= totalPages}
              className={styles.pageBtn}
            >
              <span>Next</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* User Details Modal */}
      <AdminUserDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={handleCloseDetails}
        user={selectedUserDetails}
        loading={detailsLoading}
      />
    </div>
  );
};
