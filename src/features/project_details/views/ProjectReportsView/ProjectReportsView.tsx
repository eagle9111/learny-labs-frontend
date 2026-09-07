'use client';

import React from 'react';
import { useSearchParams } from 'next/navigation';
import { useProjectDetailsStore } from '../../store/projectDetailsStore';
import {
  Loader2,
  Clock,
  Target,
  AlertTriangle,
  BookOpen,
  PieChart,
  CheckCircle2,
  AlertCircle,
  Award,
  Layers,
  Sparkles,
  Brain,
  Compass,
  FileText
} from 'lucide-react';
import { Select } from '@/core/shared/components/Select/Select';
import { useProjectReports } from '../../hooks/useProjectReports';
import projectStyles from '../ProjectViews.module.css';
import styles from './ProjectReportsView.module.css';

export const ProjectReportsView: React.FC = () => {
  const project = useProjectDetailsStore((state) => state.project);
  const searchParams = useSearchParams();
  const querySessionId = searchParams.get('session_id');

  const {
    data,
    isLoading,
    error,
    selectedSessionId,
    setSelectedSessionId,
    activeSession,
    activeReport,
    sessionMasteredTopics,
    combinedReviewItems,
    quizAccuracyPercent,
  } = useProjectReports(project, querySessionId);

  if (!project) return null;

  if (isLoading) {
    return (
      <div className={projectStyles.transcriptsTabContent}>
        <div className={projectStyles.transcriptsSidebarCard}>
          <div className={styles.loadingContainer}>
            <Loader2 size={32} className={styles.spinner} />
            <p className={styles.loadingText}>Loading session performance report...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className={projectStyles.transcriptsTabContent}>
        <div className={projectStyles.transcriptsSidebarCard}>
          <div className={styles.emptyState}>
            <AlertTriangle size={36} className={styles.errorIcon} />
            <h4 className={styles.emptyStateTitle}>Report Unavailable</h4>
            <p className={styles.emptyStateText}>{error || 'No report data available for this project.'}</p>
          </div>
        </div>
      </div>
    );
  }

  const { learning_profile } = data;

  return (
    <div className={projectStyles.transcriptsTabContent}>
      <div className={projectStyles.transcriptsSidebarCard}>
        {/* Unified Header & Controls Bar */}
        <div className={projectStyles.mediaUnifiedHeader}>
          <div className={projectStyles.mediaHeaderTitleSection}>
            <div className={projectStyles.mediaHeaderIconBadge}>
              <PieChart size={18} />
            </div>
            <div className={projectStyles.mediaHeaderMeta}>
              <h3 className={projectStyles.mediaHeaderHeading}>
                {activeSession ? `${activeSession.name} Performance Report` : 'Session Performance Report'}
              </h3>
              <span className={projectStyles.mediaHeaderSubtext}>
                {activeSession
                  ? `Performance analytics, topic mastery & review points for ${activeSession.name}`
                  : 'Select a session to view its performance report'}
              </span>
            </div>
          </div>

          <div className={projectStyles.mediaHeaderControlsSection}>
            <div className={projectStyles.mediaSessionSelectWrapper}>
              <Select
                options={[
                  { value: '', label: 'Select session...' },
                  ...(project?.sessions || []).map((s) => ({ value: s.id, label: s.name })),
                ]}
                value={selectedSessionId}
                onChange={(e) => setSelectedSessionId(e.target.value)}
                searchable={false}
                variant="sm"
              />
            </div>
          </div>
        </div>

        {/* Scrollable Report Content Area */}
        <div className={styles.scrollContentArea}>
          {activeReport ? (
            <div className={styles.reportContentGrid}>
              {/* Top KPI Metrics Row for this Session */}
              <div className={styles.kpiRow}>
                {/* Duration */}
                <div className={styles.kpiCard}>
                  <div className={styles.kpiHeader}>
                    <span className={styles.kpiLabel}>Session Time</span>
                    <div className={styles.kpiIconWrapper}>
                      <Clock size={16} />
                    </div>
                  </div>
                  <div className={styles.kpiValueRow}>
                    <span className={styles.kpiNumber}>{activeReport.duration_minutes || activeSession?.time_consumed_minutes || 0}</span>
                    <span className={styles.kpiUnit}>min</span>
                  </div>
                  <span className={styles.kpiSubtext}>Active tutoring duration</span>
                </div>

                {/* Quiz Accuracy */}
                <div className={styles.kpiCard}>
                  <div className={styles.kpiHeader}>
                    <span className={styles.kpiLabel}>Quiz Accuracy</span>
                    <div className={styles.kpiIconWrapper}>
                      <Target size={16} />
                    </div>
                  </div>
                  <div className={styles.kpiValueRow}>
                    <span className={styles.kpiNumber}>{quizAccuracyPercent}</span>
                    <span className={styles.kpiUnit}>%</span>
                  </div>
                  <span className={styles.kpiSubtext}>
                    {activeReport.quiz_total > 0
                      ? `${activeReport.quiz_correct} of ${activeReport.quiz_total} correct`
                      : 'No quizzes in session'}
                  </span>
                </div>

                {/* Topics Mastered */}
                <div className={styles.kpiCard}>
                  <div className={styles.kpiHeader}>
                    <span className={styles.kpiLabel}>Topics Mastered</span>
                    <div className={styles.kpiIconWrapper}>
                      <CheckCircle2 size={16} />
                    </div>
                  </div>
                  <div className={styles.kpiValueRow}>
                    <span className={styles.kpiNumber}>{sessionMasteredTopics.length}</span>
                    <span className={styles.kpiUnit}>
                      {sessionMasteredTopics.length === 1 ? 'topic' : 'topics'}
                    </span>
                  </div>
                  <span className={styles.kpiSubtext}>Concepts verified by tutor</span>
                </div>

                {/* Areas for Review */}
                <div className={styles.kpiCard}>
                  <div className={styles.kpiHeader}>
                    <span className={styles.kpiLabel}>Needs Review</span>
                    <div className={styles.kpiIconWrapper}>
                      <AlertCircle size={16} />
                    </div>
                  </div>
                  <div className={styles.kpiValueRow}>
                    <span className={styles.kpiNumber}>{combinedReviewItems.length}</span>
                    <span className={styles.kpiUnit}>
                      {combinedReviewItems.length === 1 ? 'item' : 'items'}
                    </span>
                  </div>
                  <span className={styles.kpiSubtext}>Recommended focus</span>
                </div>
              </div>

              {/* Executive Session Summary Card */}
              {activeReport.summary && (
                <div className={styles.sectionCard}>
                  <div className={styles.sectionCardHeader}>
                    <div className={styles.sectionTitleGroup}>
                      <FileText size={16} className={styles.sectionHeaderIcon} />
                      <h4>Session Summary & Core Concept</h4>
                    </div>
                  </div>
                  <div className={styles.sectionCardBody}>
                    <p className={styles.summaryText}>{activeReport.summary}</p>
                  </div>
                </div>
              )}

              {/* Two Column Section: Mastered Topics vs Review Topics */}
              <div className={styles.twoColumnSection}>
                {/* Mastered Topics */}
                <div className={styles.sectionCard}>
                  <div className={styles.sectionCardHeader}>
                    <div className={styles.sectionTitleGroup}>
                      <Award size={16} className={styles.sectionHeaderIcon} />
                      <h4>Mastered in This Session</h4>
                    </div>
                    <span className={styles.countPillBadge}>{sessionMasteredTopics.length} mastered</span>
                  </div>
                  <div className={styles.sectionCardBody}>
                    {sessionMasteredTopics.length > 0 ? (
                      <div className={styles.topicsListGroup}>
                        {sessionMasteredTopics.map((topic, idx) => (
                          <div key={idx} className={styles.topicRowMastered}>
                            <CheckCircle2 size={16} className={styles.topicIconMastered} />
                            <span className={styles.topicTextMastered}>{topic}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className={styles.emptyTopics}>
                        <BookOpen size={22} />
                        <p>No mastered topics recorded for this session.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Topics for Review & Pending Items */}
                <div className={styles.sectionCard}>
                  <div className={styles.sectionCardHeader}>
                    <div className={styles.sectionTitleGroup}>
                      <AlertCircle size={16} className={styles.sectionHeaderIcon} />
                      <h4>Areas for Review & Practice</h4>
                    </div>
                    <span className={styles.countPillBadge}>
                      {combinedReviewItems.length} {combinedReviewItems.length === 1 ? 'item' : 'items'}
                    </span>
                  </div>
                  <div className={styles.sectionCardBody}>
                    {combinedReviewItems.length > 0 ? (
                      <div className={styles.topicsListGroup}>
                        {combinedReviewItems.map((topic, idx) => (
                          <div key={`r-${idx}`} className={styles.topicRowReview}>
                            <AlertCircle size={16} className={styles.topicIconReview} />
                            <span className={styles.topicTextReview}>{topic}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className={styles.emptyTopics}>
                        <CheckCircle2 size={22} />
                        <p>No review items or pending topics recorded.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Key Takeaways Card */}
              {activeReport.key_takeaways && (
                <div className={styles.sectionCard}>
                  <div className={styles.sectionCardHeader}>
                    <div className={styles.sectionTitleGroup}>
                      <Sparkles size={16} className={styles.sectionHeaderIcon} />
                      <h4>Key Takeaways</h4>
                    </div>
                  </div>
                  <div className={styles.sectionCardBody}>
                    <div className={styles.takeawaysBox}>
                      <p className={styles.takeawaysText}>{activeReport.key_takeaways}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Suggested Next Steps Card */}
              {activeReport.suggested_next_steps && (
                <div className={styles.sectionCard}>
                  <div className={styles.sectionCardHeader}>
                    <div className={styles.sectionTitleGroup}>
                      <Compass size={16} className={styles.sectionHeaderIcon} />
                      <h4>Suggested Next Steps</h4>
                    </div>
                  </div>
                  <div className={styles.sectionCardBody}>
                    <p className={styles.summaryText}>{activeReport.suggested_next_steps}</p>
                  </div>
                </div>
              )}

              {/* Learner Profile Adaptations (if present) */}
              {learning_profile && (
                <div className={styles.sectionCard}>
                  <div className={styles.sectionCardHeader}>
                    <div className={styles.sectionTitleGroup}>
                      <Brain size={16} className={styles.sectionHeaderIcon} />
                      <h4>Learner Profile & Tutor Insights</h4>
                    </div>
                  </div>
                  <div className={styles.sectionCardBody}>
                    <div className={styles.profileGrid}>
                      {learning_profile.learning_style && (
                        <div className={styles.profileItem}>
                          <span className={styles.profileLabel}>Learning Style</span>
                          <span className={styles.profileValue}>{learning_profile.learning_style}</span>
                        </div>
                      )}
                      {learning_profile.preferred_pace && (
                        <div className={styles.profileItem}>
                          <span className={styles.profileLabel}>Preferred Pace</span>
                          <span className={styles.profileValue}>{learning_profile.preferred_pace}</span>
                        </div>
                      )}
                      {learning_profile.strengths && (
                        <div className={styles.profileItem}>
                          <span className={styles.profileLabel}>Identified Strengths</span>
                          <span className={styles.profileValue}>{learning_profile.strengths}</span>
                        </div>
                      )}
                      {learning_profile.goals && (
                        <div className={styles.profileItem}>
                          <span className={styles.profileLabel}>Target Goals</span>
                          <span className={styles.profileValue}>{learning_profile.goals}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <Layers size={36} className={styles.emptyIcon} />
              <h4 className={styles.emptyStateTitle}>
                {selectedSessionId ? 'No Report Found for this Session' : 'Select a Session'}
              </h4>
              <p className={styles.emptyStateText}>
                {selectedSessionId
                  ? 'A detailed performance report will be automatically generated once you complete this tutoring session.'
                  : 'Choose a session from the dropdown above to view its performance report and topic breakdown.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
