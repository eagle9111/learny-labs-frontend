'use client';

import React from 'react';
import {
  Search,
  RotateCw,
  Coins,
  Users,
  CheckCircle2,
  XCircle,
  PlusCircle,
} from 'lucide-react';
import { AdminUserBalanceItem } from '../../interfaces/adminPayment.interface';
import styles from './AdminUserBalancesTable.module.css';

interface AdminUserBalancesTableProps {
  users: AdminUserBalanceItem[];
  total: number;
  page: number;
  limit: number;
  isLoading: boolean;
  searchTerm: string;
  onSearchChange: (val: string) => void;
  onPageChange: (newPage: number) => void;
  onReload: () => void;
  onAdjustCredits: (user: AdminUserBalanceItem) => void;
}

export const AdminUserBalancesTable: React.FC<AdminUserBalancesTableProps> = ({
  users,
  total,
  page,
  limit,
  isLoading,
  searchTerm,
  onSearchChange,
  onPageChange,
  onReload,
  onAdjustCredits,
}) => {
  const totalPages = Math.max(1, Math.ceil(total / limit));

  const formatUSD = (val: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2,
    }).format(val);
  };

  return (
    <div className={styles.tableCard}>
      {/* Search Bar */}
      <div className={styles.tableFilters}>
        <div className={styles.searchWrapper}>
          <Search size={16} className={styles.searchIcon} />
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search user by name, email, or user ID..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <button
          type="button"
          className={styles.refreshBtn}
          onClick={onReload}
          title="Reload User Balances"
        >
          <RotateCw size={15} />
        </button>
      </div>

      {/* Table Content */}
      <div className={styles.tableResponsive}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.th}>User</th>
              <th className={styles.th}>Role</th>
              <th className={styles.th}>Current Credits</th>
              <th className={styles.th}>Total Spent</th>
              <th className={styles.th}>Purchases</th>
              <th className={styles.th}>Account Status</th>
              <th className={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={7} className={styles.td}>
                  <div className={styles.emptyState}>
                    <RotateCw size={24} className={styles.emptyIcon} />
                    <span className={styles.emptyTitle}>Loading user balances...</span>
                  </div>
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={7} className={styles.td}>
                  <div className={styles.emptyState}>
                    <Users size={32} className={styles.emptyIcon} />
                    <span className={styles.emptyTitle}>No users found</span>
                    <span className={styles.emptySubtitle}>
                      {searchTerm
                        ? `No match found for "${searchTerm}".`
                        : 'No user accounts available.'}
                    </span>
                  </div>
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.user_id} className={styles.tr}>
                  <td className={styles.td}>
                    <div className={styles.userCell}>
                      <span className={styles.userName}>
                        {u.full_name || 'Anonymous User'}
                      </span>
                      <span className={styles.userEmail}>{u.email}</span>
                    </div>
                  </td>
                  <td className={styles.td}>
                    <span className={styles.roleBadge}>{u.role}</span>
                  </td>
                  <td className={styles.td}>
                    <span
                      className={`${styles.balancePill} ${
                        u.credits === 0 ? styles.balanceZero : ''
                      }`}
                    >
                      <Coins size={14} /> {u.credits.toLocaleString()}
                    </span>
                  </td>
                  <td className={styles.td}>
                    <span className={styles.spentText}>
                      {formatUSD(u.total_spent_usd)}
                    </span>
                  </td>
                  <td className={styles.td}>
                    <span>{u.total_purchases_count} orders</span>
                  </td>
                  <td className={styles.td}>
                    {u.is_active ? (
                      <span className={styles.statusActive}>
                        <CheckCircle2 size={13} /> Active
                      </span>
                    ) : (
                      <span className={styles.statusInactive}>
                        <XCircle size={13} /> Suspended
                      </span>
                    )}
                  </td>
                  <td className={styles.td}>
                    <button
                      type="button"
                      className={styles.adjustBtn}
                      onClick={() => onAdjustCredits(u)}
                    >
                      <PlusCircle size={14} />
                      <span>Adjust Credits</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className={styles.pagination}>
        <span>
          Showing {users.length > 0 ? (page - 1) * limit + 1 : 0} to{' '}
          {Math.min(page * limit, total)} of {total} users
        </span>
        <div className={styles.pageButtons}>
          <button
            type="button"
            className={styles.pageBtn}
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1 || isLoading}
          >
            Previous
          </button>
          <span>
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            className={styles.pageBtn}
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages || isLoading}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};
