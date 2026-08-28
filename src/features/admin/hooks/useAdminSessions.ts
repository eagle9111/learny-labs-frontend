'use client';

import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { adminSessionService } from '../services/adminSession.service';
import {
  AdminSessionListItem,
  AdminSessionDetailResponse,
} from '../interfaces/adminSession.interface';

export const useAdminSessions = () => {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(15);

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
        page,
        page_size: pageSize,
      });

      setSessions(res.items);
      setTotal(res.total);
      setTotalPages(res.total_pages);
      setTotalTokensConsumed(res.total_tokens_consumed || 0);
      setTotalStudyMinutes(res.total_study_minutes || 0);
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
  }, [search, page, pageSize]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const handleSearchChange = (val: string) => {
    setSearch(val);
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

  return {
    search,
    page,
    pageSize,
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
    fetchSessions,
    handleSearchChange,
    handlePageChange,
    handleOpenDetails,
    handleCloseDetails,
  };
};
