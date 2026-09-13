'use client';

import React from 'react';
import {
  RefreshCw,
  Search,
  Copy,
  Check,
  TrendingUp,
  TrendingDown,
  Clock,
  HelpCircle,
} from 'lucide-react';
import { useAdminSessionEconomics } from '../../hooks/useAdminSessionEconomics';
import { adminEconomicsService } from '../../services/adminEconomics.service';
import {
  EconomicsProfitabilityFilter,
  EconomicsDurationFilter,
} from '../../interfaces/adminEconomics.interface';
import styles from './AdminEconomicsView.module.css';

export const AdminEconomicsView: React.FC = () => {
  const {
    inputCostPerM,
    outputCostPerM,
    fullHourSessionCost,
    profitabilityFilter,
    durationFilter,
    search,
    page,
    totalPages,
    total,
    items,
    loading,
    error,
    copiedId,
    handleInputCostChange,
    handleOutputCostChange,
    handleFullHourCostChange,
    handleProfitabilityFilterChange,
    handleDurationFilterChange,
    handleSearchChange,
    handlePageChange,
    handleCopyId,
    refresh,
  } = useAdminSessionEconomics();

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.headerSection}>
        <h1 className={styles.title}>Session Unit Economics & Costs</h1>
        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.refreshBtn}
            onClick={refresh}
            disabled={loading}
            title="Reload sessions"
          >
            <RefreshCw size={14} className={loading ? styles.spinningIcon : ''} />
            <span>{loading ? 'Refreshing...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className={styles.errorAlert}>
          <span>{error}</span>
          <button type="button" className={styles.retryBtn} onClick={refresh}>
            Retry
          </button>
        </div>
      )}

      {/* 3 Primary Inputs */}
      <section className={styles.inputsCard}>
        <div className={styles.inputsGrid}>
          {/* Input 1: Input Tokens Cost */}
          <div className={styles.inputField}>
            <div className={styles.inputLabelGroup}>
              <label htmlFor="input-token-cost" className={styles.inputLabel}>
                Input Tokens Cost
              </label>
              <span className={styles.inputUnitBadge}>USD / 1M tokens</span>
            </div>
            <div className={styles.currencyInputWrapper}>
              <span className={styles.currencyPrefix}>$</span>
              <input
                id="input-token-cost"
                type="number"
                step="0.01"
                min="0"
                value={inputCostPerM}
                onChange={(e) => handleInputCostChange(parseFloat(e.target.value))}
                className={styles.numberInput}
              />
            </div>
          </div>

          {/* Input 2: Output Tokens Cost */}
          <div className={styles.inputField}>
            <div className={styles.inputLabelGroup}>
              <label htmlFor="output-token-cost" className={styles.inputLabel}>
                Output Tokens Cost
              </label>
              <span className={styles.inputUnitBadge}>USD / 1M tokens</span>
            </div>
            <div className={styles.currencyInputWrapper}>
              <span className={styles.currencyPrefix}>$</span>
              <input
                id="output-token-cost"
                type="number"
                step="0.01"
                min="0"
                value={outputCostPerM}
                onChange={(e) => handleOutputCostChange(parseFloat(e.target.value))}
                className={styles.numberInput}
              />
            </div>
          </div>

          {/* Input 3: Full Hour Session Cost */}
          <div className={styles.inputField}>
            <div className={styles.inputLabelGroup}>
              <label htmlFor="hour-session-cost" className={styles.inputLabel}>
                Full Hour Session Cost
              </label>
              <span className={styles.inputUnitBadge}>USD / 60 mins</span>
            </div>
            <div className={styles.currencyInputWrapper}>
              <span className={styles.currencyPrefix}>$</span>
              <input
                id="hour-session-cost"
                type="number"
                step="0.05"
                min="0"
                value={fullHourSessionCost}
                onChange={(e) => handleFullHourCostChange(parseFloat(e.target.value))}
                className={styles.numberInput}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Filters Toolbar */}
      <div className={styles.filterToolbar}>
        <div className={styles.searchWrapper}>
          <Search size={16} className={styles.searchIcon} />
          <input
            type="text"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search by session name or email..."
            className={styles.searchInput}
          />
        </div>

        <div className={styles.filterControls}>
          {/* Profitability Filter */}
          <select
            value={profitabilityFilter}
            onChange={(e) =>
              handleProfitabilityFilterChange(e.target.value as EconomicsProfitabilityFilter)
            }
            className={styles.selectDropdown}
            aria-label="Filter by profitability"
          >
            <option value={EconomicsProfitabilityFilter.ALL}>All Margins</option>
            <option value={EconomicsProfitabilityFilter.PROFITABLE}>Profitable Only (↑)</option>
            <option value={EconomicsProfitabilityFilter.LOSS}>Loss-Making Only (↓)</option>
          </select>

          {/* Duration Filter */}
          <select
            value={durationFilter}
            onChange={(e) =>
              handleDurationFilterChange(e.target.value as EconomicsDurationFilter)
            }
            className={styles.selectDropdown}
            aria-label="Filter by duration"
          >
            <option value={EconomicsDurationFilter.ALL}>All Durations</option>
            <option value={EconomicsDurationFilter.UNDER_15_MIN}>&lt; 15 Mins</option>
            <option value={EconomicsDurationFilter.OVER_15_MIN}>&ge; 15 Mins</option>
          </select>

          <span className={styles.tableCount}>
            Showing {items.length} of {total}
          </span>
        </div>
      </div>

      {/* Table */}
      <section className={styles.tableCard}>
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>Session ID</th>
                <th className={styles.th}>Name</th>
                <th className={styles.th}>Session Time</th>
                <th className={styles.th}>Email</th>
                <th className={styles.th}>Tokens Cost</th>
                <th className={styles.th}>Profitability</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 && !loading && (
                <tr>
                  <td colSpan={6}>
                    <div className={styles.emptyState}>
                      <HelpCircle size={24} />
                      <p className={styles.emptyTitle}>No sessions found</p>
                      <p className={styles.emptyText}>
                        No sessions match the selected filters or search.
                      </p>
                    </div>
                  </td>
                </tr>
              )}

              {items.map((item) => {
                const isCopied = copiedId === item.id;
                const shortId = `${item.id.slice(0, 8)}...`;

                return (
                  <tr key={item.id} className={styles.tr}>
                    {/* Session ID */}
                    <td className={styles.td}>
                      <button
                        type="button"
                        onClick={() => handleCopyId(item.id)}
                        className={styles.sessionIdCell}
                        title={`Copy UUID: ${item.id}`}
                      >
                        <span>{shortId}</span>
                        {isCopied ? (
                          <span className={styles.copyFeedback}>
                            <Check size={12} />
                          </span>
                        ) : (
                          <Copy size={12} />
                        )}
                      </button>
                    </td>

                    {/* Name */}
                    <td className={styles.td}>
                      <div className={styles.sessionNameCol}>
                        <span className={styles.sessionNameText} title={item.name}>
                          {item.name}
                        </span>
                        {item.created_at && (
                          <span className={styles.sessionDateText}>
                            {new Date(item.created_at).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Session Time */}
                    <td className={styles.td}>
                      <div className={styles.durationBadge}>
                        <Clock size={13} />
                        <span>
                          {adminEconomicsService.formatMinutes(item.time_consumed_minutes)}
                        </span>
                      </div>
                    </td>

                    {/* Email */}
                    <td className={styles.td}>
                      <span className={styles.emailCell}>{item.user_email}</span>
                    </td>

                    {/* Tokens Cost */}
                    <td className={styles.td}>
                      <div className={styles.tokensCostCell}>
                        <span className={styles.tokensCostVal}>
                          {adminEconomicsService.formatCurrency(item.tokens_cost)}
                        </span>
                        <span className={styles.tokensSubtext}>
                          {adminEconomicsService.formatNumber(item.total_tokens)} tokens
                        </span>
                      </div>
                    </td>

                    {/* Profitability Status */}
                    <td className={styles.td}>
                      {item.is_profitable ? (
                        <span
                          className={styles.profitBadge}
                          title={`Expected: ${adminEconomicsService.formatCurrency(
                            item.expected_session_value
                          )} | Net: +${adminEconomicsService.formatCurrency(item.net_margin)}`}
                        >
                          <TrendingUp size={14} className={styles.arrowIcon} />
                          <span>
                            +{adminEconomicsService.formatCurrency(Math.max(0, item.net_margin))}
                          </span>
                        </span>
                      ) : (
                        <span
                          className={styles.lossBadge}
                          title={`Expected: ${adminEconomicsService.formatCurrency(
                            item.expected_session_value
                          )} | Net: ${adminEconomicsService.formatCurrency(item.net_margin)}`}
                        >
                          <TrendingDown size={14} className={styles.arrowIcon} />
                          <span>
                            {adminEconomicsService.formatCurrency(item.net_margin)}
                          </span>
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className={styles.pagination}>
            <span className={styles.paginationInfo}>
              Page {page} of {totalPages}
            </span>
            <div className={styles.paginationControls}>
              <button
                type="button"
                onClick={() => handlePageChange(page - 1)}
                disabled={page <= 1}
                className={styles.pageBtn}
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= totalPages}
                className={styles.pageBtn}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
