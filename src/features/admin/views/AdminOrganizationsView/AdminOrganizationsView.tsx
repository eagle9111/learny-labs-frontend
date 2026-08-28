'use client';

import React from 'react';
import {
  Building2,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import { useAdminOrganizations } from '../../hooks/useAdminOrganizations';
import { AdminOrgCard } from '../../components/AdminOrgCard/AdminOrgCard';
import { AdminOrgDetailsModal } from '../../components/AdminOrgDetailsModal/AdminOrgDetailsModal';
import { AdminOrgStudentEditModal } from '../../components/AdminOrgStudentEditModal/AdminOrgStudentEditModal';
import { AdminOrgRejectModal } from '../../components/AdminOrgRejectModal/AdminOrgRejectModal';
import { AdminOrgStatusFilter } from '../../interfaces/admin.interface';
import styles from './AdminOrganizationsView.module.css';

export const AdminOrganizationsView: React.FC = () => {
  const {
    activeTab,
    search,
    statusFilter,
    page,
    organizations,
    total,
    totalPages,
    activeCount,
    notActivatedCount,
    loading,
    error,
    selectedOrgDetails,
    detailsLoading,
    detailsError,
    editingStudent,
    rejectingOrg,
    actionLoading,
    fetchOrganizations,
    handleTabChange,
    handleSearchChange,
    handleStatusFilterChange,
    handlePageChange,
    handleOpenDetails,
    handleCloseDetails,
    handleToggleStatus,
    handleUpdateLimit,
    handleApproveOrg,
    handleOpenReject,
    handleCloseReject,
    handleConfirmReject,
    handleOpenEditStudent,
    handleCloseEditStudent,
    handleSaveStudent,
    handleDeleteStudent,
  } = useAdminOrganizations();

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.headerSection}>
        <div className={styles.headerTitles}>
          <h1 className={styles.title}>Organizations Management</h1>
          <p className={styles.subtitle}>
            Oversee active institutions, student capacities, and approve newly registered organizations
          </p>
        </div>

        <button
          type="button"
          className={styles.refreshBtn}
          onClick={fetchOrganizations}
          disabled={loading}
          title="Refresh organizations list"
        >
          <RefreshCw size={14} className={loading ? styles.spinningIcon : ''} />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className={styles.errorAlert} role="alert">
          <span>{error}</span>
          <button type="button" onClick={fetchOrganizations} className={styles.retryBtn}>
            Retry
          </button>
        </div>
      )}

      {/* Tabs & Controls */}
      <div className={styles.tabsRow}>
        <div className={styles.tabList}>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'active' ? styles.tabBtnActive : ''}`}
            onClick={() => handleTabChange('active')}
          >
            <Building2 size={16} />
            <span>Active Organizations</span>
          </button>

          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'not_activated' ? styles.tabBtnActive : ''}`}
            onClick={() => handleTabChange('not_activated')}
          >
            <ShieldAlert size={16} />
            <span>Not Activated</span>
            {notActivatedCount > 0 && (
              <span className={styles.rejectedBadge}>{notActivatedCount}</span>
            )}
          </button>

          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'all' ? styles.tabBtnActive : ''}`}
            onClick={() => handleTabChange('all')}
          >
            <span>All</span>
          </button>
        </div>

        <div className={styles.controlsRow}>
          <div className={styles.searchBox}>
            <Search size={14} className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search by name, slug, or email..."
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className={styles.searchInput}
            />
          </div>

          {activeTab === 'all' && (
            <select
              value={statusFilter}
              onChange={(e) => handleStatusFilterChange(e.target.value as AdminOrgStatusFilter)}
              className={styles.filterSelect}
            >
              <option value={AdminOrgStatusFilter.ALL}>All Statuses</option>
              <option value={AdminOrgStatusFilter.ACTIVE}>Active</option>
              <option value={AdminOrgStatusFilter.NOT_ACTIVATED}>Not Activated</option>
            </select>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className={styles.orgGrid}>
        {organizations.length === 0 && !loading ? (
          <div className={styles.emptyGrid}>
            <ShieldAlert size={32} style={{ opacity: 0.5 }} />
            <p>
              {activeTab === 'active'
                ? 'No active organizations found.'
                : activeTab === 'not_activated'
                ? 'No unactivated or pending organizations found.'
                : 'No organizations found matching your criteria.'}
            </p>
          </div>
        ) : (
          organizations.map((org) => (
            <AdminOrgCard
              key={org.id}
              organization={org}
              onOpenDetails={handleOpenDetails}
              onToggleStatus={handleToggleStatus}
              actionLoading={actionLoading}
            />
          ))
        )}
      </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className={styles.paginationRow}>
              <span>
                Showing page {page} of {totalPages} ({total} organizations total)
              </span>
              <div className={styles.paginationActions}>
                <button
                  type="button"
                  className={styles.pageBtn}
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page <= 1}
                >
                  <ChevronLeft size={14} /> Previous
                </button>
                <button
                  type="button"
                  className={styles.pageBtn}
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page >= totalPages}
                >
                  Next <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}

      {/* Details Modal */}
      <AdminOrgDetailsModal
        organization={selectedOrgDetails}
        loading={detailsLoading}
        error={detailsError}
        onClose={handleCloseDetails}
        onToggleStatus={handleToggleStatus}
        onUpdateLimit={handleUpdateLimit}
        onOpenEditStudent={handleOpenEditStudent}
        onDeleteStudent={handleDeleteStudent}
        onApprove={handleApproveOrg}
        actionLoading={actionLoading}
      />

      {/* Student Edit Modal */}
      <AdminOrgStudentEditModal
        student={editingStudent}
        onClose={handleCloseEditStudent}
        onSave={handleSaveStudent}
        actionLoading={actionLoading}
      />

      {/* Reject Modal */}
      <AdminOrgRejectModal
        organization={rejectingOrg}
        onClose={handleCloseReject}
        onConfirmReject={handleConfirmReject}
        actionLoading={actionLoading}
      />
    </div>
  );
};
