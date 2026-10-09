'use client';

import React from 'react';
import {
  TicketPercent,
  Plus,
  Search,
  Edit2,
  Trash2,
  Coins,
  Users,
  CheckCircle,
  AlertCircle,
  Loader2,
  TrendingUp,
} from 'lucide-react';
import { useAdminPromoCodes } from '../../hooks/useAdminPromoCodes';
import { AdminPromoCodeModal } from '../../components/AdminPromoCodeModal/AdminPromoCodeModal';
import styles from './AdminPromoCodesView.module.css';

export const AdminPromoCodesView: React.FC = () => {
  const {
    promoCodes,
    rawCount,
    isLoading,
    error,
    isModalOpen,
    editingPromo,
    isSubmitting,
    formError,
    openCreateModal,
    openEditModal,
    closeModal,
    handleSave,
    deletingId,
    setDeletingId,
    isDeleting,
    handleDelete,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
  } = useAdminPromoCodes();

  // Metrics calculation
  const totalRedemptions = promoCodes.reduce((sum, p) => sum + p.redemption_count, 0);
  const totalCreditsGranted = promoCodes.reduce((sum, p) => sum + p.credits * p.redemption_count, 0);
  const activeCount = promoCodes.filter((p) => p.is_active && p.redemption_count < p.max_redemptions).length;

  const formatDate = (isoStr: string) => {
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return isoStr;
    }
  };

  return (
    <div className={styles.container}>
      {/* Top Header */}
      <div className={styles.header}>
        <div className={styles.headerText}>
          <h1 className={styles.pageTitle}>Promo Codes</h1>
          <p className={styles.pageSubtitle}>
            Manage promotional codes, credit grants, and redemption allowances across Learny Labs.
          </p>
        </div>
        <button
          type="button"
          className={styles.createBtn}
          onClick={openCreateModal}
        >
          <Plus size={16} />
          <span>Create Promo Code</span>
        </button>
      </div>

      {/* Top KPI Cards */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>
            <TicketPercent size={20} />
          </div>
          <div className={styles.statContent}>
            <span className={styles.statValue}>{rawCount}</span>
            <span className={styles.statLabel}>Total Codes</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon}>
            <CheckCircle size={20} />
          </div>
          <div className={styles.statContent}>
            <span className={styles.statValue}>{activeCount}</span>
            <span className={styles.statLabel}>Active &amp; Claimable</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon}>
            <Users size={20} />
          </div>
          <div className={styles.statContent}>
            <span className={styles.statValue}>{totalRedemptions.toLocaleString()}</span>
            <span className={styles.statLabel}>Total Claims</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon}>
            <Coins size={20} />
          </div>
          <div className={styles.statContent}>
            <span className={styles.statValue}>{totalCreditsGranted.toLocaleString()}</span>
            <span className={styles.statLabel}>Credits Granted</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className={styles.controlsBar}>
        <div className={styles.searchWrap}>
          <Search size={15} className={styles.searchIcon} />
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search by code name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className={styles.filterTabs}>
          <button
            type="button"
            className={`${styles.filterTab} ${statusFilter === 'all' ? styles.filterTabActive : ''}`}
            onClick={() => setStatusFilter('all')}
          >
            All
          </button>
          <button
            type="button"
            className={`${styles.filterTab} ${statusFilter === 'active' ? styles.filterTabActive : ''}`}
            onClick={() => setStatusFilter('active')}
          >
            Active
          </button>
          <button
            type="button"
            className={`${styles.filterTab} ${statusFilter === 'depleted' ? styles.filterTabActive : ''}`}
            onClick={() => setStatusFilter('depleted')}
          >
            Depleted
          </button>
          <button
            type="button"
            className={`${styles.filterTab} ${statusFilter === 'inactive' ? styles.filterTabActive : ''}`}
            onClick={() => setStatusFilter('inactive')}
          >
            Inactive
          </button>
        </div>
      </div>

      {/* Main Table */}
      <div className={styles.tableCard}>
        {isLoading ? (
          <div className={styles.loadingState}>
            <Loader2 size={24} className={styles.spinner} />
            <span>Loading promo codes...</span>
          </div>
        ) : error ? (
          <div className={styles.emptyState}>
            <AlertCircle size={32} color="#ef4444" />
            <p>{error}</p>
          </div>
        ) : promoCodes.length === 0 ? (
          <div className={styles.emptyState}>
            <TicketPercent size={40} className={styles.emptyIcon} />
            <p>No promo codes found matching your criteria.</p>
          </div>
        ) : (
          <div className={styles.tableResponsive}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>Code Name</th>
                  <th className={styles.th}>Credits Granted</th>
                  <th className={styles.th}>Redemption Progress</th>
                  <th className={styles.th}>Status</th>
                  <th className={styles.th}>Created Date</th>
                  <th className={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {promoCodes.map((item) => {
                  const pct = Math.min(100, Math.round((item.redemption_count / item.max_redemptions) * 100));
                  const isDepleted = item.redemption_count >= item.max_redemptions;

                  return (
                    <tr key={item.id} className={styles.tr}>
                      <td className={styles.td}>
                        <span className={styles.codeBadge}>{item.code}</span>
                      </td>

                      <td className={styles.td}>
                        <span className={styles.creditsBadge}>
                          <Coins size={14} />
                          <span>+{item.credits} Credits</span>
                        </span>
                      </td>

                      <td className={styles.td}>
                        <div className={styles.usageCell}>
                          <div className={styles.usageText}>
                            <span>{item.redemption_count} / {item.max_redemptions} users</span>
                            <span>{pct}%</span>
                          </div>
                          <div className={styles.usageBarBg}>
                            <div
                              className={styles.usageBarFill}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className={styles.td}>
                        {!item.is_active ? (
                          <span className={styles.statusInactive}>Inactive</span>
                        ) : isDepleted ? (
                          <span className={styles.statusDepleted}>Depleted</span>
                        ) : (
                          <span className={styles.statusActive}>Active</span>
                        )}
                      </td>

                      <td className={styles.td}>
                        <span>{formatDate(item.created_at)}</span>
                      </td>

                      <td className={styles.td}>
                        <div className={styles.actionBtns}>
                          <button
                            type="button"
                            className={styles.editBtn}
                            onClick={() => openEditModal(item)}
                            title="Edit promo code"
                            aria-label="Edit promo code"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            type="button"
                            className={styles.deleteBtn}
                            onClick={() => setDeletingId(item.id)}
                            title="Delete promo code"
                            aria-label="Delete promo code"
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
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      <AdminPromoCodeModal
        isOpen={isModalOpen}
        onClose={closeModal}
        promo={editingPromo}
        onSave={handleSave}
        isSubmitting={isSubmitting}
        error={formError}
      />

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className={styles.deleteDialog} role="dialog" aria-modal="true">
          <div className={styles.deleteBox}>
            <h4 className={styles.deleteTitle}>Delete Promo Code</h4>
            <p className={styles.deleteText}>
              Are you sure you want to delete this promo code? Once deleted, new users will no longer be able to redeem it. Existing transactions will remain logged in user histories.
            </p>
            <div className={styles.deleteActions}>
              <button
                type="button"
                className={styles.cancelDeleteBtn}
                onClick={() => setDeletingId(null)}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className={styles.confirmDeleteBtn}
                onClick={() => handleDelete(deletingId)}
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
