import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { projectDetailsApiService } from '../services/project_details_api.service';
import { Project, Session } from '@/core/interfaces/session.interface';
import { ProjectDetailsFormatterService } from '../services/project_details_formatter.service';

export interface ProjectReportSummary {
  total_sessions: number;
  total_time_minutes: number;
  total_quizzes: number;
  total_correct: number;
  avg_accuracy_percentage: number;
  topics_mastered_count: number;
}

export interface LearningProfile {
  learning_style: string;
  preferred_pace: string;
  interests: string;
  strengths: string;
  weaknesses: string;
  goals: string;
}

export interface SessionReportSummary {
  session_id: string;
  session_name: string;
  created_at: string;
  duration_minutes: number;
  topics_covered: string;
  topics_mastered: string;
  topics_pending: string;
  topics_for_review: string;
  key_takeaways: string;
  suggested_next_steps: string;
  quiz_total: number;
  quiz_correct: number;
  summary: string;
  greeting_context: string;
}

export interface ProjectReportData {
  summary: ProjectReportSummary;
  learning_profile: LearningProfile | null;
  misconceptions: string[];
  session_reports: SessionReportSummary[];
}

export const useProjectReports = (
  project: Project | null,
  querySessionId?: string | null,
  externalSessionId?: string,
  onSessionChange?: (id: string) => void
) => {
  const [timeFilter, setTimeFilter] = useState<string>('all_time');
  const [sortOrder, setSortOrder] = useState<string>('newest');
  const [data, setData] = useState<ProjectReportData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [internalSessionId, setInternalSessionId] = useState<string>('');

  const selectedSessionId = externalSessionId || internalSessionId;
  const setSelectedSessionId = useCallback((id: string) => {
    setInternalSessionId(id);
    onSessionChange?.(id);
  }, [onSessionChange]);

  const activeRequestIdRef = useRef<number>(0);

  const fetchReports = useCallback(async () => {
    if (!project) return;
    const reqId = ++activeRequestIdRef.current;
    setIsLoading(true);
    setError(null);
    try {
      const response = await projectDetailsApiService.fetchProjectReports(project.id, timeFilter, sortOrder);
      if (activeRequestIdRef.current === reqId) {
        setData(response);
      }
    } catch (err) {
      if (activeRequestIdRef.current === reqId) {
        console.error(err);
        setError("Failed to load project reports.");
      }
    } finally {
      if (activeRequestIdRef.current === reqId) {
        setIsLoading(false);
      }
    }
  }, [project, timeFilter, sortOrder]);

  useEffect(() => {
    return () => {
      // Invalidate on unmount
      activeRequestIdRef.current++;
    };
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  // Set default selected session: URL query param or newest session in project
  useEffect(() => {
    if (querySessionId) {
      setSelectedSessionId(querySessionId);
    } else if (!selectedSessionId && project?.sessions && project.sessions.length > 0) {
      const sorted = [...project.sessions].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setSelectedSessionId(sorted[0].id);
    }
  }, [querySessionId, project?.sessions, selectedSessionId, setSelectedSessionId]);

  const activeSession: Session | null = useMemo(() => {
    return project?.sessions?.find((s) => s.id === selectedSessionId) || null;
  }, [project?.sessions, selectedSessionId]);

  const activeReport: SessionReportSummary | null = useMemo(() => {
    if (!data?.session_reports) return null;
    return data.session_reports.find((s) => s.session_id === selectedSessionId) || null;
  }, [data?.session_reports, selectedSessionId]);

  const sessionMasteredTopics = useMemo(
    () => ProjectDetailsFormatterService.parseReportList(activeReport?.topics_mastered),
    [activeReport?.topics_mastered]
  );

  const sessionReviewTopics = useMemo(
    () => ProjectDetailsFormatterService.parseReportList(activeReport?.topics_for_review),
    [activeReport?.topics_for_review]
  );

  const sessionPendingTopics = useMemo(
    () => ProjectDetailsFormatterService.parseReportList(activeReport?.topics_pending),
    [activeReport?.topics_pending]
  );

  const combinedReviewItems = useMemo(
    () => [...sessionReviewTopics, ...sessionPendingTopics],
    [sessionReviewTopics, sessionPendingTopics]
  );

  const quizAccuracyPercent = useMemo(
    () => ProjectDetailsFormatterService.calculateQuizAccuracy(activeReport?.quiz_correct, activeReport?.quiz_total),
    [activeReport?.quiz_correct, activeReport?.quiz_total]
  );

  return {
    timeFilter,
    setTimeFilter,
    sortOrder,
    setSortOrder,
    data,
    isLoading,
    error,
    refresh: fetchReports,
    selectedSessionId,
    setSelectedSessionId,
    activeSession,
    activeReport,
    sessionMasteredTopics,
    combinedReviewItems,
    quizAccuracyPercent,
  };
};

