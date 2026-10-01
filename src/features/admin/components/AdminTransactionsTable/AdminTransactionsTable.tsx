'use client';

import React, { useState } from 'react';
import {
  Search,
  RotateCw,
  Copy,
  Check,
  ExternalLink,
  Coins,
  Receipt,
  CheckCircle2,
  Clock,
  XCircle,
  Undo2,
} from 'lucide-react';
import {
  AdminTransactionItem,
  AdminPaymentFilterStatus,
} from '../../interfaces/adminPayment.interface';
import styles from './AdminTransactionsTable.module.css';

interface AdminTransactionsTableProps {
  transactions: AdminTransactionItem[];
  total: number;
  page: number;
  limit: number;
  isLoading: boolean;
  statusFilter: AdminPaymentFilterStatus;
  searchTerm: string;
  onSearchChange: (val: string) => void;
  onStatusFilterChange: (status: AdminPaymentFilterStatus) => void;
  onPageChange: (newPage: number) => void;
  onReload: () => void;
  onViewDetails: (tx: AdminTransactionItem) => void;
}

export const AdminTransactionsTable: React.FC<AdminTransactionsTableProps> = ({
  transactions,
  total,
  page,
  limit,
  isLoading,
  statusFilter,
  searchTerm,
  onSearchChange,
  onStatusFilterChange,
  onPageChange,
  onReload,
  onViewDetails,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyTicket = (ticket: string) => {
    navigator.clipboard.writeText(ticket);
    setCopiedId(ticket);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const formatUSD = (val: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2,
    }).format(val);
  };

  const formatDate = (isoString: string): string => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  const renderStatusBadge = (status: string) => {
    const s = status.toLowerCase();
    if (s === 'success' || s === 'completed') {
      return (
        <span className={`${styles.badge} ${styles.badgeSuccess}`}>
          <CheckCircle2 size={12} /> Success
        </span>
      );
    }
    if (s === 'pending') {
      return (
        <span className={`${styles.badge} ${styles.badgePending}`}>
          <Clock size={12} /> Pending
        </span>
      );
    }
    if (s === 'refunded') {
      return (
        <span className={`${styles.badge} ${styles.badgeRefunded}`}>
          <Undo2 size={12} /> Refunded
        </span>
      );
    }
    return (
      <span className={`${styles.badge} ${styles.badgeFailed}`}>
        <XCircle size={12} /> {status}
      </span>
    );
  };

  return (
    <div className={styles.tableCard}>
      {/* Top Filter Bar */}
      <div className={styles.tableFilters}>
        <div className={styles.searchWrapper}>
          <Search size={16} className={styles.searchIcon} />
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search by ticket #, external ID, user email, or invoice..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <div className={styles.filterControls}>
          <select
            className={styles.statusSelect}
            value={statusFilter}
            onChange={(e) =>
              onStatusFilterChange(e.target.value as AdminPaymentFilterStatus)
            }
          >
            <option value={AdminPaymentFilterStatus.ALL}>All Statuses</option>
            <option value={AdminPaymentFilterStatus.SUCCESS}>Success Only</option>
            <option value={AdminPaymentFilterStatus.PENDING}>Pending Only</option>
            <option value={AdminPaymentFilterStatus.FAILED}>Failed Only</option>
            <option value={AdminPaymentFilterStatus.REFUNDED}>Refunded Only</option>
          </select>

          <button
            type="button"
            className={styles.refreshBtn}
            onClick={onReload}
            title="Reload Transactions"
          >
            <RotateCw size={15} />
          </button>
        </div>
      </div>

      {/* Table Content */}
      <div className={styles.tableResponsive}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.th}>Ticket / Reference</th>
              <th className={styles.th}>Customer</th>
              <th className={styles.th}>Plan</th>
              <th className={styles.th}>Amount</th>
              <th className={styles.th}>Credits</th>
              <th className={styles.th}>Status</th>
              <th className={styles.th}>Date</th>
              <th className={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={8} className={styles.td}>
                  <div className={styles.emptyState}>
                    <RotateCw size={24} className={styles.emptyIcon} />
                    <span className={styles.emptyTitle}>Loading transactions...</span>
                  </div>
                </td>
              </tr>
            ) : transactions.length === 0 ? (
              <tr>
                <td colSpan={8} className={styles.td}>
                  <div className={styles.emptyState}>
                    <Receipt size={32} className={styles.emptyIcon} />
                    <span className={styles.emptyTitle}>No transactions found</span>
                    <span className={styles.emptySubtitle}>
                      {searchTerm
                        ? `No match for "${searchTerm}". Try a different ticket or email.`
                        : 'No transactions have been logged for this filter.'}
                    </span>
                  </div>
                </td>
              </tr>
            ) : (
              transactions.map((tx) => (
                <tr key={tx.id} className={styles.tr}>
                  <td className={styles.td}>
                    <div className={styles.ticketCell}>
                      <span className={styles.ticketText}>
                        {tx.external_id || tx.id.slice(0, 12)}
                      </span>
                      <button
                        type="button"
                        className={styles.copyBtn}
                        onClick={() =>
                          handleCopyTicket(tx.external_id || tx.id)
                        }
                        title="Copy Ticket Reference"
                      >
                        {copiedId === (tx.external_id || tx.id) ? (
                          <Check size={13} />
                        ) : (
                          <Copy size={13} />
                        )}
                      </button>
                    </div>
                  </td>
                  <td className={styles.td}>
                    <div className={styles.userCell}>
                      <span className={styles.userEmail}>
                        {tx.user_email || 'Anonymous User'}
                      </span>
                    </div>
                  </td>
                  <td className={styles.td}>
                    <span className={styles.planText}>
                      {tx.plan_name || 'Standard Pack'}
                    </span>
                  </td>
                  <td className={styles.td}>
                    <span className={styles.amountCell}>
                      {formatUSD(tx.amount)}
                    </span>
                  </td>
                  <td className={styles.td}>
                    <span className={styles.creditsCell}>
                      <Coins size={14} /> +{tx.credits.toLocaleString()}
                    </span>
                  </td>
                  <td className={styles.td}>{renderStatusBadge(tx.status)}</td>
                  <td className={styles.td}>{formatDate(tx.created_at)}</td>
                  <td className={styles.td}>
                    <button
                      type="button"
                      className={styles.detailsBtn}
                      onClick={() => onViewDetails(tx)}
                    >
                      <ExternalLink size={13} />
                      <span>Details</span>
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
          Showing {transactions.length > 0 ? (page - 1) * limit + 1 : 0} to{' '}
          {Math.min(page * limit, total)} of {total} transactions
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
