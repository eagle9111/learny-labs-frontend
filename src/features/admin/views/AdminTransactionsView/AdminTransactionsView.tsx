'use client';

import React from 'react';
import { RotateCw, Receipt, Users, Calendar } from 'lucide-react';
import { useAdminBilling } from '../../hooks/useAdminBilling';
import { useAdminCreditAdjustment } from '../../hooks/useAdminCreditAdjustment';
import {
  AdminBillingViewTab,
  AdminPaymentDateRangeOption,
} from '../../interfaces/adminPayment.interface';
import { AdminPaymentStatsCards } from '../../components/AdminPaymentStatsCards/AdminPaymentStatsCards';
import { AdminTransactionsTable } from '../../components/AdminTransactionsTable/AdminTransactionsTable';
import { AdminUserBalancesTable } from '../../components/AdminUserBalancesTable/AdminUserBalancesTable';
import { AdminCreditAdjustmentModal } from '../../components/AdminCreditAdjustmentModal/AdminCreditAdjustmentModal';
import { AdminTransactionDetailsModal } from '../../components/AdminTransactionDetailsModal/AdminTransactionDetailsModal';
import styles from './AdminTransactionsView.module.css';

export const AdminTransactionsView: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    dateRange,
    setDateRange,
    customStartDate,
    customEndDate,
    setCustomStartDate,
    setCustomEndDate,
    applyCustomDateRange,
    analytics,
    isAnalyticsLoading,
    transactions,
    transactionsTotal,
    transactionsPage,
    transactionsLimit,
    isTransactionsLoading,
    statusFilter,
    setStatusFilter,
    searchTerm,
    handleSearchChange,
    setTransactionsPage,
    reloadTransactions,
    users,
    usersTotal,
    usersPage,
    usersLimit,
    isUsersLoading,
    userSearchTerm,
    handleUserSearchChange,
    setUsersPage,
    reloadUsers,
    selectedTx,
    openTxDetails,
    closeTxDetails,
    isRefunding,
    refundError,
    refundSuccess,
    handleRefund,
    refreshAll,
  } = useAdminBilling();

  const {
    isOpen: isAdjustModalOpen,
    targetUser,
    actionType,
    amountStr,
    parsedAmount,
    reasonStr,
    isConfirmChecked,
    isSubmitting: isAdjustSubmitting,
    errorMessage: adjustErrorMessage,
    validationError: adjustValidationError,
    isValid: isAdjustValid,
    currentBalance,
    calculatedNewBalance,
    openAdjustmentModal,
    closeAdjustmentModal,
    setActionType,
    setAmountStr,
    setReasonStr,
    setIsConfirmChecked,
    applyPreset,
    submitAdjustment,
  } = useAdminCreditAdjustment(refreshAll);

  return (
    <div className={styles.container}>
      {/* 1. Header Section */}
      <div className={styles.headerSection}>
        <div className={styles.headerTitles}>
          <h1 className={styles.title}>Financial Analytics & Billing</h1>
          <p className={styles.subtitle}>
            Monitor platform revenue, audit checkout tickets, and manage user credit balances.
          </p>
        </div>

        <div className={styles.headerActions}>
          <select
            className={styles.dateRangeSelect}
            value={dateRange}
            onChange={(e) =>
              setDateRange(e.target.value as AdminPaymentDateRangeOption)
            }
          >
            <option value={AdminPaymentDateRangeOption.ALL_TIME}>All Time</option>
            <option value={AdminPaymentDateRangeOption.TODAY}>Today</option>
            <option value={AdminPaymentDateRangeOption.LAST_7_DAYS}>Last 7 Days</option>
            <option value={AdminPaymentDateRangeOption.LAST_30_DAYS}>Last 30 Days</option>
            <option value={AdminPaymentDateRangeOption.LAST_90_DAYS}>Last 90 Days</option>
            <option value={AdminPaymentDateRangeOption.CUSTOM}>Custom Range...</option>
          </select>

          {dateRange === AdminPaymentDateRangeOption.CUSTOM && (
            <div className={styles.customDateRangeWrapper}>
              <div className={styles.dateInputGroup}>
                <span>From:</span>
                <input
                  type="date"
                  className={styles.dateInput}
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                />
              </div>
              <div className={styles.dateInputGroup}>
                <span>To:</span>
                <input
                  type="date"
                  className={styles.dateInput}
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                />
              </div>
              <button
                type="button"
                className={styles.applyDateBtn}
                onClick={applyCustomDateRange}
                disabled={!customStartDate && !customEndDate}
              >
                Apply
              </button>
            </div>
          )}

          <button
            type="button"
            className={styles.refreshAllBtn}
            onClick={refreshAll}
            title="Refresh Financial Data"
          >
            <RotateCw size={14} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* 2. Top KPI Cards */}
      <AdminPaymentStatsCards
        analytics={analytics}
        isLoading={isAnalyticsLoading}
      />

      {/* 3. Navigation Tabs */}
      <div className={styles.tabsContainer}>
        <button
          type="button"
          className={`${styles.tabBtn} ${
            activeTab === AdminBillingViewTab.OVERVIEW_TRANSACTIONS
              ? styles.tabBtnActive
              : ''
          }`}
          onClick={() =>
            setActiveTab(AdminBillingViewTab.OVERVIEW_TRANSACTIONS)
          }
        >
          <Receipt size={16} />
          <span>Transactions Ledger</span>
          <span className={styles.tabCountBadge}>
            {transactionsTotal.toLocaleString()}
          </span>
        </button>

        <button
          type="button"
          className={`${styles.tabBtn} ${
            activeTab === AdminBillingViewTab.USER_BALANCES
              ? styles.tabBtnActive
              : ''
          }`}
          onClick={() => setActiveTab(AdminBillingViewTab.USER_BALANCES)}
        >
          <Users size={16} />
          <span>User Credit Balances</span>
          <span className={styles.tabCountBadge}>
            {usersTotal.toLocaleString()}
          </span>
        </button>
      </div>

      {/* 4. Active Tab Content */}
      <div className={styles.tabContent}>
        {activeTab === AdminBillingViewTab.OVERVIEW_TRANSACTIONS ? (
          <AdminTransactionsTable
            transactions={transactions}
            total={transactionsTotal}
            page={transactionsPage}
            limit={transactionsLimit}
            isLoading={isTransactionsLoading}
            statusFilter={statusFilter}
            searchTerm={searchTerm}
            onSearchChange={handleSearchChange}
            onStatusFilterChange={setStatusFilter}
            onPageChange={setTransactionsPage}
            onReload={reloadTransactions}
            onViewDetails={openTxDetails}
          />
        ) : (
          <AdminUserBalancesTable
            users={users}
            total={usersTotal}
            page={usersPage}
            limit={usersLimit}
            isLoading={isUsersLoading}
            searchTerm={userSearchTerm}
            onSearchChange={handleUserSearchChange}
            onPageChange={setUsersPage}
            onReload={reloadUsers}
            onAdjustCredits={openAdjustmentModal}
          />
        )}
      </div>

      {/* 5. Modals */}
      <AdminCreditAdjustmentModal
        isOpen={isAdjustModalOpen}
        targetUser={targetUser}
        actionType={actionType}
        amountStr={amountStr}
        parsedAmount={parsedAmount}
        reasonStr={reasonStr}
        isConfirmChecked={isConfirmChecked}
        isSubmitting={isAdjustSubmitting}
        errorMessage={adjustErrorMessage}
        validationError={adjustValidationError}
        isValid={isAdjustValid}
        currentBalance={currentBalance}
        calculatedNewBalance={calculatedNewBalance}
        onClose={closeAdjustmentModal}
        onActionTypeChange={setActionType}
        onAmountChange={setAmountStr}
        onReasonChange={setReasonStr}
        onConfirmChange={setIsConfirmChecked}
        onApplyPreset={applyPreset}
        onSubmit={submitAdjustment}
      />

      <AdminTransactionDetailsModal
        transaction={selectedTx}
        onClose={closeTxDetails}
        onRefund={handleRefund}
        isRefunding={isRefunding}
        refundError={refundError}
        refundSuccess={refundSuccess}
      />
    </div>
  );
};
