'use client';

import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { showAlert } from '@/core/shared/alert';
import { adminSessionService } from '../services/adminSession.service';
import {
  AdminSessionListItem,
  AdminSessionDetailResponse,
  AdminSessionStatusFilter,
} from '../interfaces/adminSession.interface';

export const useAdminSessions = () => {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(15);
  const [statusFilter, setStatusFilter] = useState<AdminSessionStatusFilter>(
    AdminSessionStatusFilter.ALL
  );
  const [blockedSessionsCount, setBlockedSessionsCount] = useState(0);

  const [sessions, setSessions] = useState<AdminSessionListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTokensConsumed, setTotalTokensConsumed] = useState(0);
  const [totalStudyMinutes, setTotalStudyMinutes] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Details Modal
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [selectedSessionDetails, setSelectedSessionDetails] = useState<AdminSessionDetailResponse | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminSessionService.fetchSessions({
        search: search.trim() || undefined,
        status: statusFilter,
        page,
        page_size: pageSize,
      });

      setSessions(res.items);
      setTotal(res.total);
      setTotalPages(res.total_pages);
      setTotalTokensConsumed(res.total_tokens_consumed || 0);
      setTotalStudyMinutes(res.total_study_minutes || 0);
      setBlockedSessionsCount(res.blocked_sessions_count || 0);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.detail || 'Failed to load sessions');
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred while loading sessions');
      }
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page, pageSize]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const handleSearchChange = (val: string) => {
    setSearch(val);
    setPage(1);
  };

  const handleStatusFilterChange = (status: AdminSessionStatusFilter) => {
    setStatusFilter(status);
    setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  const handleOpenDetails = async (sessionId: string) => {
    setSelectedSessionId(sessionId);
    setDetailsLoading(true);
    setDetailsError(null);
    setSelectedSessionDetails(null);
    try {
      const details = await adminSessionService.fetchSessionDetails(sessionId);
      setSelectedSessionDetails(details);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setDetailsError(err.response?.data?.detail || 'Failed to load session details');
      } else if (err instanceof Error) {
        setDetailsError(err.message);
      } else {
        setDetailsError('An unexpected error occurred while loading session details');
      }
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleCloseDetails = () => {
    setSelectedSessionId(null);
    setSelectedSessionDetails(null);
    setDetailsError(null);
  };

  const [toggleLoadingId, setToggleLoadingId] = useState<string | null>(null);

  const handleToggleSessionFlag = async (sessionId: string, reason?: string, addonTokens?: number) => {
    setToggleLoadingId(sessionId);
    try {
      const res = await adminSessionService.toggleSessionFlag(sessionId, reason, addonTokens);

      setSessions((prev) =>
        prev.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                is_flagged: res.is_flagged,
                flag_reason: res.flag_reason,
                flagged_at: res.flagged_at,
                token_allowance_addon: res.token_allowance_addon,
                unbanned_at: res.unbanned_at,
              }
            : s
        )
      );

      setSelectedSessionDetails((prev) => {
        if (prev && prev.id === sessionId) {
          return {
            ...prev,
            is_flagged: res.is_flagged,
            flag_reason: res.flag_reason,
            flagged_at: res.flagged_at,
            token_allowance_addon: res.token_allowance_addon,
            unbanned_at: res.unbanned_at,
          };
        }
        return prev;
      });

      showAlert.success(
        res.is_flagged
          ? 'Session paused & banned under Fair Usage protection.'
          : res.message || 'Session unbanned & pardoned. Token allowance extended by +2M tokens!'
      );

      // Re-fetch to keep tab badge counters and filtered list in sync
      fetchSessions();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        showAlert.error(err.response?.data?.detail || 'Failed to toggle session status');
      } else if (err instanceof Error) {
        showAlert.error(err.message);
      } else {
        showAlert.error('An unexpected error occurred while toggling session status');
      }
    } finally {
      setToggleLoadingId(null);
    }
  };

  const handleUnflagSession = async (sessionId: string) => {
    setToggleLoadingId(sessionId);
    try {
      await adminSessionService.unflagSession(sessionId);

      // Optimistically update UI
      setSessions((prev) =>
        prev.map((s) =>
          s.id === sessionId
            ? { ...s, is_flagged: false, flag_reason: null, flagged_at: null }
            : s
        )
      );
      setSelectedSessionDetails((prev) => {
        if (prev && prev.id === sessionId) {
          return { ...prev, is_flagged: false, flag_reason: null, flagged_at: null };
        }
        return prev;
      });

      showAlert.success('Session unbanned. Granted +2M token allowance and reset fair usage metrics.');
      fetchSessions();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        showAlert.error(err.response?.data?.detail || 'Failed to unban session');
      } else if (err instanceof Error) {
        showAlert.error(err.message);
      } else {
        showAlert.error('An unexpected error occurred while unbanning the session');
      }
    } finally {
      setToggleLoadingId(null);
    }
  };

  return {
    search,
    page,
    pageSize,
    statusFilter,
    blockedSessionsCount,
    sessions,
    total,
    totalPages,
    totalTokensConsumed,
    totalStudyMinutes,
    loading,
    error,
    selectedSessionId,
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
  };
};
