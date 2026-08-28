import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/core/store/authStore';
import {
  organizationApi,
  type OrgAnalyticsOverviewResponse,
  type StudentDetailAnalyticsResponse,
  type OrgUserItem,
} from '@/core/apis/organization.api';
import { AnalyticsTimeframe } from '@/core/enums/org_user.enum';

export const useOrgAnalytics = () => {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    if (user && user.role !== 'org_owner') {
      router.replace('/');
    }
  }, [user, router]);

  const [timeframe, setTimeframe] = useState<AnalyticsTimeframe>(AnalyticsTimeframe.DAYS_30);
  
  // Overview state
  const [overviewData, setOverviewData] = useState<OrgAnalyticsOverviewResponse | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [overviewError, setOverviewError] = useState<string | null>(null);

  // Students list for selector
  const [students, setStudents] = useState<OrgUserItem[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);

  // Individual student drill-down state
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [studentAnalytics, setStudentAnalytics] = useState<StudentDetailAnalyticsResponse | null>(null);
  const [loadingStudent, setLoadingStudent] = useState(false);
  const [studentError, setStudentError] = useState<string | null>(null);

  const fetchOverview = useCallback(async () => {
    try {
      setLoadingOverview(true);
      setOverviewError(null);
      const data = await organizationApi.getAnalyticsOverview(timeframe);
      setOverviewData(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load organization analytics';
      setOverviewError(msg);
    } finally {
      setLoadingOverview(false);
    }
  }, [timeframe]);

  const fetchStudentsList = useCallback(async () => {
    try {
      setLoadingStudents(true);
      const res = await organizationApi.getUsers({ limit: 100 });
      setStudents(res.users);
    } catch {
      // ignore
    } finally {
      setLoadingStudents(false);
    }
  }, []);

  const fetchStudentAnalytics = useCallback(async (studentId: string) => {
    try {
      setLoadingStudent(true);
      setStudentError(null);
      const data = await organizationApi.getStudentAnalytics(studentId);
      setStudentAnalytics(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load student analytics';
      setStudentError(msg);
    } finally {
      setLoadingStudent(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  useEffect(() => {
    fetchStudentsList();
  }, [fetchStudentsList]);

  useEffect(() => {
    if (selectedStudentId) {
      fetchStudentAnalytics(selectedStudentId);
    } else {
      setStudentAnalytics(null);
    }
  }, [selectedStudentId, fetchStudentAnalytics]);

  const handleSelectStudent = (studentId: string | null) => {
    setSelectedStudentId(studentId);
  };

  return {
    timeframe,
    setTimeframe,
    overviewData,
    loadingOverview,
    overviewError,
    students,
    loadingStudents,
    selectedStudentId,
    studentAnalytics,
    loadingStudent,
    studentError,
    handleSelectStudent,
    refreshAnalytics: fetchOverview,
  };
};
