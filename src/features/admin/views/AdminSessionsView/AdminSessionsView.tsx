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
} from 'lucide-react';
import { useAdminSessions } from '../../hooks/useAdminSessions';
import { AdminSessionDetailsModal } from '../../components/AdminSessionDetailsModal/AdminSessionDetailsModal';
import styles from './AdminSessionsView.module.css';

export const AdminSessionsView: React.FC = () => {
  const {
    search,
    page,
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
    fetchSessions,
    handleSearchChange,
    handlePageChange,
    handleOpenDetails,
    handleCloseDetails,
  } = useAdminSessions();

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return '—';
    try {
      return new Date(dateStr).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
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
      <div className={styles.headerSection}>
        <div className={styles.headerTitles}>
          <h1 className={styles.title}>Session Management</h1>
          <p className={styles.subtitle}>
            Monitor active learning sessions, token consumption, student goals, and mastery results
          </p>
        </div>

        <button
          type="button"
          className={styles.refreshBtn}
          onClick={fetchSessions}
          disabled={loading}
          title="Refresh sessions list"
        >
          <RefreshCw size={14} className={loading ? styles.spinningIcon : ''} />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className={styles.errorAlert} role="alert">
          <span>{error}</span>
          <button type="button" onClick={fetchSessions} className={styles.retryBtn}>
            Retry
          </button>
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
      </div>

      {/* Controls */}
      <div className={styles.controlsRow}>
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
                <th>Mastery</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && sessions.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className={styles.emptyTable}>Loading sessions...</div>
                  </td>
                </tr>
              ) : sessions.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className={styles.emptyTable}>
                      <GraduationCap size={32} style={{ opacity: 0.4 }} />
                      <span>No sessions found matching your search.</span>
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
                          <Zap size={12} style={{ color: '#d97706' }} />
                          {formatTokens(s.total_tokens)}
                        </span>
                        <span className={styles.tokenDetailSub}>
                          In: {formatTokens(s.input_tokens)} &bull; Out: {formatTokens(s.output_tokens)}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontWeight: 500 }}>
                        {s.time_consumed_minutes} min
                      </span>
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
                      <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                        {formatDate(s.created_at)}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={styles.inspectBtn}
                        onClick={() => handleOpenDetails(s.id)}
                      >
                        <span>Details</span>
                        <ExternalLink size={12} />
                      </button>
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
            <span>
              Showing page {page} of {totalPages} ({total} sessions total)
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
      </div>

      {/* Details Modal */}
      <AdminSessionDetailsModal
        session={selectedSessionDetails}
        loading={detailsLoading}
        error={detailsError}
        onClose={handleCloseDetails}
      />
    </div>
  );
};
