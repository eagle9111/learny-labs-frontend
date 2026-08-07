import { useState, useCallback, useEffect } from 'react';
import { projectDetailsApiService } from '../services/project_details_api.service';
import { Project } from '@/core/interfaces/session.interface';

export interface SessionReport {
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
}

export interface ReportData {
  summary: any;
  learning_profile: any;
  misconceptions: string[];
  session_reports: SessionReport[];
}

export const useProjectReports = (project: Project | null) => {
  const [selectedSessionId, setSelectedSessionId] = useState<string>('');
  const [data, setData] = useState<ReportData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReports = useCallback(async () => {
    if (!project) return;
    setIsLoading(true);
    setError(null);
    try {
      const response = await projectDetailsApiService.fetchProjectReports(project.id, 'all_time', 'newest');
      setData(response);
      
      if (!selectedSessionId && response.session_reports && response.session_reports.length > 0) {
        setSelectedSessionId(response.session_reports[0].session_id);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to load project reports.");
    } finally {
      setIsLoading(false);
    }
  }, [project, selectedSessionId]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  return {
    selectedSessionId,
    setSelectedSessionId,
    data,
    isLoading,
    error,
  };
};
