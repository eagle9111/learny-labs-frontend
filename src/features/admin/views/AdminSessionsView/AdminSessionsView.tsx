'use client';

import React from 'react';
import {
  GraduationCap,
  Zap,
  Clock,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useAdminSessions } from '../../hooks/useAdminSessions';
import { AdminSessionDetailsModal } from '../../components/AdminSessionDetailsModal/AdminSessionDetailsModal';
import { AdminSessionStatusFilter } from '../../interfaces/adminSession.interface';
import styles from './AdminSessionsView.module.css';

export const AdminSessionsView: React.FC = () => {
  const {
    search,
    page,
    statusFilter,
    blockedSessionsCount,
    sessions,
    total,
    totalPages,
    totalTokensConsumed,
    totalStudyMinutes,
    loading,
    error,
    selectedSessionDetails,
    detailsLoading,
    detailsError,
    toggleLoadingId,
    fetchSessions,
    handleSearchChange,
    handleStatusFilterChange,
    handlePageChange,
    handleOpenDetails,
    handleCloseDetails,
    handleToggleSessionFlag,
    handleUnflagSession,
  } = useAdminSessions();

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return '—';
    try {
      return new Date(dateStr).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const formatTokens = (tokens: number) => {
    return new Intl.NumberFormat().format(tokens);
  };

  const studyHours = (totalStudyMinutes / 60).toFixed(1);

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h1 className={styles.title}>Learning Sessions</h1>
          <p className={styles.subtitle}>
            Monitor active and completed AI blackboard sessions, token consumption, study goals, and fair usage flags.
          </p>
        </div>

        <button
          type="button"
          className={styles.refreshBtn}
          onClick={() => fetchSessions()}
          disabled={loading}
          title="Refresh Sessions"
        >
          <RefreshCw size={14} className={loading ? styles.spin : ''} />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className={styles.errorBanner} role="alert">
          {error}
        </div>
      )}

      {/* Top KPI Stat Cards */}
      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <div className={`${styles.kpiIconBox} ${styles.kpiIconBlue}`}>
            <Layers size={22} />
          </div>
          <div className={styles.kpiInfo}>
            <span className={styles.kpiLabel}>Total Sessions</span>
            <span className={styles.kpiValue}>{formatTokens(total)}</span>
          </div>
        </div>

        <div className={styles.kpiCard}>
          <div className={`${styles.kpiIconBox} ${styles.kpiIconAmber}`}>
            <Zap size={22} />
          </div>
          <div className={styles.kpiInfo}>
            <span className={styles.kpiLabel}>Total Tokens Consumed</span>
            <span className={styles.kpiValue}>{formatTokens(totalTokensConsumed)}</span>
          </div>
        </div>

        <div className={styles.kpiCard}>
          <div className={`${styles.kpiIconBox} ${styles.kpiIconGreen}`}>
            <Clock size={22} />
          </div>
          <div className={styles.kpiInfo}>
            <span className={styles.kpiLabel}>Total Study Time</span>
            <span className={styles.kpiValue}>{studyHours} hrs</span>
          </div>
        </div>

        <div className={styles.kpiCard}>
          <div className={`${styles.kpiIconBox} ${styles.kpiIconRed}`}>
            <ShieldAlert size={22} />
          </div>
          <div className={styles.kpiInfo}>
            <span className={styles.kpiLabel}>Blocked / Paused</span>
            <span className={styles.kpiValue}>{formatTokens(blockedSessionsCount)}</span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className={styles.controlsRow}>
        <div className={styles.statusTabs}>
          <button
            type="button"
            className={`${styles.statusTab} ${
              statusFilter === AdminSessionStatusFilter.ALL ? styles.statusTabActive : ''
            }`}
            onClick={() => handleStatusFilterChange(AdminSessionStatusFilter.ALL)}
          >
            <span>All Sessions</span>
          </button>
          <button
            type="button"
            className={`${styles.statusTab} ${
              statusFilter === AdminSessionStatusFilter.ACTIVE ? styles.statusTabActive : ''
            }`}
            onClick={() => handleStatusFilterChange(AdminSessionStatusFilter.ACTIVE)}
          >
            <ShieldCheck size={14} />
            <span>Active</span>
          </button>
          <button
            type="button"
            className={`${styles.statusTab} ${
              statusFilter === AdminSessionStatusFilter.BLOCKED ? styles.statusTabActive : ''
            }`}
            onClick={() => handleStatusFilterChange(AdminSessionStatusFilter.BLOCKED)}
          >
            <ShieldAlert size={14} />
            <span>Blocked</span>
            {blockedSessionsCount > 0 && (
              <span className={styles.blockedBadge}>{blockedSessionsCount}</span>
            )}
          </button>
        </div>

        <div className={styles.searchBox}>
          <Search size={14} className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search by student, email, session title, goal..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className={styles.searchInput}
          />
        </div>
      </div>

      {/* Sessions Table */}
      <div className={styles.tableCard}>
        <div className={styles.tableWrapper}>
          <table className={styles.sessionsTable}>
            <thead>
              <tr>
                <th>Session & Goal</th>
                <th>Student / Owner</th>
                <th>Tokens Consumed</th>
                <th>Duration</th>
                <th>Status</th>
                <th>Mastery</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && sessions.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <div className={styles.emptyTable}>Loading sessions...</div>
                  </td>
                </tr>
              ) : sessions.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <div className={styles.emptyTable}>
                      <GraduationCap size={32} />
                      <span>
                        {statusFilter === AdminSessionStatusFilter.BLOCKED
                          ? 'No blocked or paused sessions found.'
                          : statusFilter === AdminSessionStatusFilter.ACTIVE
                          ? 'No active sessions found.'
                          : 'No sessions found matching your search.'}
                      </span>
                    </div>
                  </td>
                </tr>
              ) : (
                sessions.map((s) => (
                  <tr key={s.id} className={styles.tableRow}>
                    <td>
                      <div className={styles.sessionNameCol}>
                        <span className={styles.sessionNameText} title={s.name}>
                          {s.name}
                        </span>
                        <span className={styles.sessionGoalText} title={s.learning_goal}>
                          {s.learning_goal}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className={styles.ownerCell}>
                        <div className={styles.ownerAvatar}>
                          {(s.user_name || s.user_email || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div className={styles.ownerMeta}>
                          <span className={styles.ownerNameText}>
                            {s.user_name || 'Anonymous'}
                          </span>
                          <span className={styles.ownerOrgText}>
                            {s.organization_name || s.user_email}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className={styles.tokenCell}>
                        <span className={styles.totalTokensBadge}>
                          <Zap size={12} />
                          {formatTokens(s.total_tokens)}
                          {s.token_allowance_addon ? ` (+${formatTokens(s.token_allowance_addon)})` : ''}
                        </span>
                        <span className={styles.tokenDetailSub}>
                          In: {formatTokens(s.input_tokens)} &bull; Out: {formatTokens(s.output_tokens)}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className={styles.durationText}>
                        {s.time_consumed_minutes} min
                      </span>
                    </td>
                    <td>
                      {s.is_flagged ? (
                        <span
                          className={styles.flaggedBadge}
                          title={`Paused: ${s.flag_reason || 'Fair usage'}`}
                        >
                          <ShieldAlert size={12} />
                          <span>Paused</span>
                        </span>
                      ) : (
                        <span className={styles.activeBadge}>
                          <ShieldCheck size={12} />
                          <span>Active</span>
                        </span>
                      )}
                    </td>
                    <td>
                      {s.mastery_score !== null ? (
                        <span className={styles.masteryChip}>
                          {s.mastery_score}%
                        </span>
                      ) : (
                        <span className={styles.noReportText}>Pending</span>
                      )}
                    </td>
                    <td>
                      <span className={styles.dateText}>
                        {formatDate(s.created_at)}
                      </span>
                    </td>
                    <td>
                      <div className={styles.actionsCol}>
                        <button
                          type="button"
                          className={styles.inspectBtn}
                          onClick={() => handleOpenDetails(s.id)}
                        >
                          <span>Details</span>
                          <ExternalLink size={12} />
                        </button>
                        {s.is_flagged ? (
                          <button
                            type="button"
                            className={styles.unbanBtn}
                            onClick={() => handleUnflagSession(s.id)}
                            disabled={toggleLoadingId === s.id}
                            title="Unban session & allow student to resume"
                          >
                            <ShieldCheck size={12} />
                            <span>{toggleLoadingId === s.id ? '...' : 'Unban'}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            className={styles.banBtn}
                            onClick={() => handleToggleSessionFlag(s.id, 'admin_manual_ban')}
                            disabled={toggleLoadingId === s.id}
                            title="Pause session under Fair Usage protection"
                          >
                            <ShieldAlert size={12} />
                            <span>{toggleLoadingId === s.id ? '...' : 'Ban'}</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className={styles.paginationRow}>
            <span className={styles.pageMeta}>
              Showing page {page} of {totalPages} ({total} total sessions)
            </span>
            <div className={styles.pageButtons}>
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
      </div>

      {/* Details Modal */}
      <AdminSessionDetailsModal
        session={selectedSessionDetails}
        loading={detailsLoading}
        error={detailsError}
        onClose={handleCloseDetails}
        onToggleFlag={(sessionId, reason) => {
          if (selectedSessionDetails?.is_flagged) {
            handleUnflagSession(sessionId);
          } else {
            handleToggleSessionFlag(sessionId, reason);
          }
        }}
        isToggleLoading={toggleLoadingId === (selectedSessionDetails?.id || null)}
      />
    </div>
  );
};
