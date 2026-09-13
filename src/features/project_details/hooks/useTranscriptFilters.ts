'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { SessionTranscript, Session, TranscriptSenderFilter, TranscriptTimeSort, TranscriptTimeFilter, PaginatedTranscriptsResponse } from '@/core/interfaces/session.interface';
import { fetchSessionTranscripts, downloadSessionTranscriptsExport } from '@/core/services/session.service';
import { exportTranscripts } from '@/core/services/export.service';
import { showAlert } from '@/core/shared/alert';

export interface UseTranscriptFiltersProps {
  sessionId: string;
  sessions: Session[];
}

const isSystemPrompt = (text: string): boolean => {
  const t = (text || '').trim();
  return (
    t.startsWith('[SESSION_') ||
    t.startsWith('[SYSTEM_') ||
    t.startsWith('[SYSTEM:') ||
    t.startsWith('[System:') ||
    t.startsWith('*[System:') ||
    t.startsWith('[IDLE_PING') ||
    t.startsWith('[USER_INTERRUPT') ||
    (t.startsWith('[') && t.endsWith(']'))
  );
};

export const useTranscriptFilters = ({
  sessionId,
  sessions,
}: UseTranscriptFiltersProps) => {
  const [senderFilter, setSenderFilter] = useState<TranscriptSenderFilter>(TranscriptSenderFilter.BOTH);
  const [timeFilter, setTimeFilter] = useState<TranscriptTimeFilter>(TranscriptTimeFilter.ALL_TIME);
  const [timeSort, setTimeSort] = useState<TranscriptTimeSort>(TranscriptTimeSort.OLDEST);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [transcripts, setTranscripts] = useState<SessionTranscript[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  
  const pageSize = 10; // Messages per page
  const activeRequestIdRef = useRef<number>(0);

  // Reset page when session, senderFilter, timeFilter, or sorting changes
  useEffect(() => {
    setCurrentPage(1);
  }, [sessionId, senderFilter, timeFilter, timeSort]);

  // Fetch paginated and filtered transcripts from backend
  useEffect(() => {
    if (!sessionId) {
      setTranscripts([]);
      setTotalCount(0);
      return;
    }

    const reqId = ++activeRequestIdRef.current;
    setIsLoading(true);

    fetchSessionTranscripts(sessionId, {
      page: currentPage,
      page_size: pageSize,
      sender: senderFilter,
      time_filter: timeFilter,
      order: timeSort === TranscriptTimeSort.NEWEST ? 'desc' : 'asc',
    })
      .then((res) => {
        if (activeRequestIdRef.current !== reqId) return;
        const data = res as PaginatedTranscriptsResponse;
        const cleanItems = (data.items || []).filter((t) => !isSystemPrompt(t.text));
        setTranscripts(cleanItems);
        setTotalCount(data.total || 0);
      })
      .catch((err) => {
        if (activeRequestIdRef.current !== reqId) return;
        console.error('Failed to load transcripts:', err);
        showAlert.error('Failed to load transcripts');
      })
      .finally(() => {
        if (activeRequestIdRef.current === reqId) {
          setIsLoading(false);
        }
      });
  }, [sessionId, senderFilter, timeFilter, timeSort, currentPage]);

  // Find the selected session object for metadata (like the session name)
  const currentSession = useMemo(() => {
    return sessions.find(s => s.id === sessionId);
  }, [sessions, sessionId]);

  const totalPages = useMemo(() => {
    return Math.max(1, Math.ceil(totalCount / pageSize));
  }, [totalCount, pageSize]);

  // Export functionality using dedicated export service
  const handleExport = async (format: 'txt' | 'json' | 'md' | 'pdf') => {
    if (!currentSession || !sessionId) return;
    try {
      setIsLoading(true);
      const res = await fetchSessionTranscripts(sessionId, {
        sender: senderFilter,
        time_filter: timeFilter,
        order: timeSort === TranscriptTimeSort.NEWEST ? 'desc' : 'asc',
      });
      const allTranscripts = (res as PaginatedTranscriptsResponse)?.items || (res as SessionTranscript[]) || [];
      if (!allTranscripts || allTranscripts.length === 0) {
        showAlert.warning('No transcripts found to export');
        return;
      }
      exportTranscripts(allTranscripts, currentSession.name, format);
      showAlert.success('Transcript exported successfully');
    } catch (err) {
      console.error('Failed to export:', err);
      showAlert.error('Failed to export transcript');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportAll = async (format: 'txt' | 'json' | 'md' | 'pdf') => {
    if (!currentSession || !sessionId) return;
    try {
      setIsLoading(true);
      const safeSessionName = currentSession.name.replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '_') || 'Session';

      if (format === 'pdf') {
        const res = await fetchSessionTranscripts(sessionId, {
          sender: TranscriptSenderFilter.BOTH,
          time_filter: TranscriptTimeFilter.ALL_TIME,
          order: 'asc',
          page: 1,
          page_size: 1000,
        });
        const allTranscripts = (res as PaginatedTranscriptsResponse)?.items || (res as SessionTranscript[]) || [];
        if (!allTranscripts || allTranscripts.length === 0) {
          showAlert.warning('No transcripts found to export');
          return;
        }
        exportTranscripts(allTranscripts, currentSession.name, 'pdf');
        showAlert.success('Entire chat transcript exported as PDF successfully');
        return;
      }

      const blob = await downloadSessionTranscriptsExport(sessionId, format);
      if (!blob || blob.size === 0) {
        showAlert.warning('No transcripts found to export');
        return;
      }
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${safeSessionName}_Transcripts.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      showAlert.success('Entire chat transcript exported successfully');
    } catch (err) {
      console.error('Failed to export all:', err);
      showAlert.error('Failed to export entire transcript');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    senderFilter,
    setSenderFilter,
    timeFilter,
    setTimeFilter,
    timeSort,
    setTimeSort,
    currentPage,
    setCurrentPage,
    totalPages,
    transcripts,
    isLoading,
    hasTranscripts: totalCount > 0,
    handleExport,
    handleExportAll,
    currentSessionName: currentSession?.name || '',
  };
};
