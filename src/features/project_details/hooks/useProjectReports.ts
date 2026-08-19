import { useState, useCallback, useEffect } from 'react';
import { projectDetailsApiService } from '../services/project_details_api.service';
import { Project } from '@/core/interfaces/session.interface';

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

export const useProjectReports = (project: Project | null) => {
  const [timeFilter, setTimeFilter] = useState<string>('all_time');
  const [sortOrder, setSortOrder] = useState<string>('newest');
  const [data, setData] = useState<ProjectReportData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReports = useCallback(async () => {
    if (!project) return;
    setIsLoading(true);
    setError(null);
    try {
      const response = await projectDetailsApiService.fetchProjectReports(project.id, timeFilter, sortOrder);
      setData(response);
    } catch (err) {
      console.error(err);
      setError("Failed to load project reports.");
    } finally {
      setIsLoading(false);
    }
  }, [project, timeFilter, sortOrder]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  return {
    timeFilter,
    setTimeFilter,
    sortOrder,
    setSortOrder,
    data,
    isLoading,
    error,
    refresh: fetchReports,
  };
};
