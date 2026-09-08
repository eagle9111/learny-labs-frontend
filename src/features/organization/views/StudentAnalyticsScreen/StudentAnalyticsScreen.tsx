'use client';

import React, { useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { BarChart2 } from 'lucide-react';
import { Navbar } from '@/core/shared/components/Navbar/Navbar';
import { Select } from '@/core/shared/components/Select/Select';
import { useOrgAnalytics } from '../../hooks/useOrgAnalytics';
import { AnalyticsTimeframe } from '@/core/enums/org_user.enum';
import { StudentAnalyticsSkeleton } from '../../components/skeletons/StudentAnalyticsSkeleton/StudentAnalyticsSkeleton';
import styles from './StudentAnalyticsScreen.module.css';

export const StudentAnalyticsScreen: React.FC = () => {
  const searchParams = useSearchParams();
  const initialStudentId = searchParams.get('student');

  const {
    timeframe,
    setTimeframe,
    overviewData,
    loadingOverview,
    overviewError,
    students,
    selectedStudentId,
    studentAnalytics,
    loadingStudent,
    studentError,
    handleSelectStudent,
  } = useOrgAnalytics();

  useEffect(() => {
    if (initialStudentId) {
      handleSelectStudent(initialStudentId);
    }
  }, [initialStudentId, handleSelectStudent]);

  const studentOptions = useMemo(() => [
    { value: '', label: 'Select student...' },
    ...students.map((s) => ({
      value: s.id,
      label: s.full_name ? `${s.full_name} (${s.email})` : s.email,
    })),
  ], [students]);

  if (loadingOverview && !overviewData) {
    return (
      <div className={styles.screenContainer}>
        <Navbar title="Student Analytics" hideMenuOnDesktop={false} showProjectSelector={false} />
        <main className={styles.mainContent}>
          <StudentAnalyticsSkeleton />
        </main>
      </div>
    );
  }

  return (
    <div className={styles.screenContainer}>
      <Navbar title="Student Analytics" hideMenuOnDesktop={false} showProjectSelector={false} />

      <main className={styles.mainContent}>
        {/* Unified Top Header Bar */}
        <div className={styles.mediaUnifiedHeader}>
          <div className={styles.mediaHeaderTitleSection}>
            <div className={styles.mediaHeaderIconBadge}>
              <BarChart2 size={18} />
            </div>
            <div className={styles.mediaHeaderMeta}>
              <h3 className={styles.mediaHeaderHeading}>Student Analytics</h3>
              <span className={styles.mediaHeaderSubtext}>
                Performance metrics, engagement logs, and study analytics
              </span>
            </div>
          </div>

          <div className={styles.timeframeGroup}>
            <button
              type="button"
              className={`${styles.timeframeBtn} ${
                timeframe === AnalyticsTimeframe.DAYS_7 ? styles.timeframeBtnActive : ''
              }`}
              onClick={() => setTimeframe(AnalyticsTimeframe.DAYS_7)}
            >
              7d
            </button>
            <button
              type="button"
              className={`${styles.timeframeBtn} ${
                timeframe === AnalyticsTimeframe.DAYS_30 ? styles.timeframeBtnActive : ''
              }`}
              onClick={() => setTimeframe(AnalyticsTimeframe.DAYS_30)}
            >
              30d
            </button>
            <button
              type="button"
              className={`${styles.timeframeBtn} ${
                timeframe === AnalyticsTimeframe.DAYS_90 ? styles.timeframeBtnActive : ''
              }`}
              onClick={() => setTimeframe(AnalyticsTimeframe.DAYS_90)}
            >
              90d
            </button>
          </div>
        </div>

        {/* Overview KPI Cards */}
        <div className={styles.kpiGrid}>
          <div className={styles.kpiCard}>
            <span className={styles.kpiLabel}>Students</span>
            <div className={styles.kpiValue}>
              {loadingOverview ? '—' : overviewData?.total_students || 0}
            </div>
            <span className={styles.kpiSub}>
              {overviewData?.active_students || 0} active
            </span>
          </div>

          <div className={styles.kpiCard}>
            <span className={styles.kpiLabel}>Study Time</span>
            <div className={styles.kpiValue}>
              {loadingOverview ? '—' : `${overviewData?.total_study_hours || 0}h`}
            </div>
            <span className={styles.kpiSub}>Total duration</span>
          </div>

          <div className={styles.kpiCard}>
            <span className={styles.kpiLabel}>Sessions</span>
            <div className={styles.kpiValue}>
              {loadingOverview ? '—' : overviewData?.total_sessions || 0}
            </div>
            <span className={styles.kpiSub}>Completed</span>
          </div>

          <div className={styles.kpiCard}>
            <span className={styles.kpiLabel}>Quiz Accuracy</span>
            <div className={styles.kpiValue}>
              {loadingOverview ? '—' : `${overviewData?.average_quiz_accuracy || 0}%`}
            </div>
            <span className={styles.kpiSub}>
              {overviewData?.total_quizzes_taken || 0} quizzes
            </span>
          </div>
        </div>

        {/* Diagnostics Panels */}
        <div className={styles.twoColGrid}>
          <div className={styles.panel}>
            <h2 className={styles.panelTitle}>Mastered Topics</h2>
            <div className={styles.topicList}>
              {loadingOverview ? (
                <div className={styles.emptyMsg}>Loading...</div>
              ) : overviewData?.top_mastered_topics && overviewData.top_mastered_topics.length > 0 ? (
                overviewData.top_mastered_topics.map((item, idx) => (
                  <span key={idx} className={styles.topicItem}>
                    <span>{item.topic}</span>
                    <span className={styles.topicCount}>({item.student_count})</span>
                  </span>
                ))
              ) : (
                <div className={styles.emptyMsg}>No data recorded.</div>
              )}
            </div>
          </div>

          <div className={styles.panel}>
            <h2 className={styles.panelTitle}>Topics for Review</h2>
            <div className={styles.topicList}>
              {loadingOverview ? (
                <div className={styles.emptyMsg}>Loading...</div>
              ) : overviewData?.topics_needing_review && overviewData.topics_needing_review.length > 0 ? (
                overviewData.topics_needing_review.map((item, idx) => (
                  <span key={idx} className={styles.topicItem}>
                    <span>{item.topic}</span>
                    <span className={styles.topicCount}>({item.student_count})</span>
                  </span>
                ))
              ) : (
                <div className={styles.emptyMsg}>No review items.</div>
              )}
            </div>
          </div>
        </div>

        {/* Student Drill-Down */}
        <div className={styles.drillDownSection}>
          <div className={styles.drillDownHeader}>
            <h2 className={styles.panelTitle}>Student Details</h2>

            <div className={styles.studentSelectContainer}>
              <Select
                options={studentOptions}
                value={selectedStudentId || ''}
                onChange={(e) => handleSelectStudent(e.target.value || null)}
                searchable={true}
                variant="sm"
              />
            </div>
          </div>

          {loadingStudent ? (
            <div className={styles.emptyMsg}>Loading student data...</div>
          ) : studentError ? (
            <div className={styles.emptyMsg}>{studentError}</div>
          ) : studentAnalytics ? (
            <div className={styles.studentDetailsWrapper}>
              <div className={styles.studentInfoBar}>
                <div>
                  <div className={styles.studentInfoName}>
                    {studentAnalytics.student.full_name || 'Unnamed Student'}
                  </div>
                  <div className={styles.studentInfoEmail}>
                    {studentAnalytics.student.email}
                  </div>
                </div>

                <div className={styles.studentTraits}>
                  {studentAnalytics.learning_style && (
                    <span className={styles.traitItem}>Style: {studentAnalytics.learning_style}</span>
                  )}
                  {studentAnalytics.preferred_pace && (
                    <span className={styles.traitItem}>Pace: {studentAnalytics.preferred_pace}</span>
                  )}
                </div>
              </div>

              <div className={styles.kpiGrid}>
                <div className={styles.kpiCard}>
                  <span className={styles.kpiLabel}>Study Time</span>
                  <div className={styles.kpiValue}>{studentAnalytics.total_study_minutes}m</div>
                </div>
                <div className={styles.kpiCard}>
                  <span className={styles.kpiLabel}>Sessions</span>
                  <div className={styles.kpiValue}>{studentAnalytics.total_sessions}</div>
                </div>
                <div className={styles.kpiCard}>
                  <span className={styles.kpiLabel}>Quiz Score</span>
                  <div className={styles.kpiValue}>{studentAnalytics.quiz_accuracy_percentage}%</div>
                </div>
              </div>

              {studentAnalytics.recent_sessions.length > 0 ? (
                <table className={styles.historyTable}>
                  <thead>
                    <tr>
                      <th>Session</th>
                      <th>Project</th>
                      <th>Duration</th>
                      <th>Quiz</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentAnalytics.recent_sessions.map((sess) => (
                      <tr key={sess.session_id}>
                        <td>{sess.session_name}</td>
                        <td>{sess.project_name || '—'}</td>
                        <td>{sess.duration_minutes}m</td>
                        <td>{sess.quiz_score || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className={styles.emptyMsg}>No sessions yet.</div>
              )}
            </div>
          ) : (
            <div className={styles.emptyMsg}>Select a student above to view individual data.</div>
          )}
        </div>
      </main>
    </div>
  );
};
