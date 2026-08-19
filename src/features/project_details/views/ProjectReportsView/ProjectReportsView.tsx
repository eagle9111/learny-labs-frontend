'use client';

import React from 'react';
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
  Calendar,
} from 'lucide-react';
import { Select } from '@/core/shared/components/Select/Select';
import { useProjectReports } from '../../hooks/useProjectReports';
import projectStyles from '../ProjectViews.module.css';
import styles from './ProjectReportsView.module.css';

const parseList = (text?: string): string[] => {
  if (!text) return [];
  return text
    .split(/(?:,|\n|•|-|\d+\.)/)
    .map((item) => item.trim())
    .filter((item) => {
      const lower = item.toLowerCase();
      return (
        item.length > 0 &&
        lower !== 'none' &&
        lower !== 'n/a' &&
        lower !== 'null' &&
        lower !== 'no' &&
        lower !== 'nil'
      );
    });
};

export const ProjectReportsView: React.FC = () => {
  const project = useProjectDetailsStore((state) => state.project);
  const {
    timeFilter,
    setTimeFilter,
    data,
    isLoading,
    error,
  } = useProjectReports(project);

  if (!project) return null;

  if (isLoading) {
    return (
      <div className={projectStyles.transcriptsTabContent}>
        <div className={projectStyles.transcriptsSidebarCard}>
          <div className={styles.loadingContainer}>
            <Loader2 size={32} className={styles.spinner} />
            <p className={styles.loadingText}>Generating project report...</p>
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
            <AlertTriangle size={32} className={styles.errorIcon} />
            <p className={styles.emptyStateText}>{error || 'No report data available for this project.'}</p>
          </div>
        </div>
      </div>
    );
  }

  const { summary, learning_profile, misconceptions, session_reports } = data;

  // Aggregate all unique mastered topics across all sessions
  const allMasteredTopics = Array.from(
    new Set(
      session_reports.flatMap((s) => parseList(s.topics_mastered))
    )
  );

  // Aggregate all unique topics for review
  const allReviewTopics = Array.from(
    new Set(
      session_reports.flatMap((s) => parseList(s.topics_for_review))
    )
  );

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
              <h3 className={projectStyles.mediaHeaderHeading}>Project Performance Report</h3>
              <span className={projectStyles.mediaHeaderSubtext}>
                Comprehensive learning progress & mastery across {project.name}
              </span>
            </div>
          </div>

          <div className={projectStyles.mediaHeaderControlsSection}>
            <div className={projectStyles.mediaSessionSelectWrapper}>
              <Select
                options={[
                  { value: 'all_time', label: 'All Time' },
                  { value: 'last_7_days', label: 'Last 7 Days' },
                  { value: 'today', label: 'Today' },
                ]}
                value={timeFilter}
                onChange={(e) => setTimeFilter(e.target.value)}
                searchable={false}
                variant="sm"
              />
            </div>
          </div>
        </div>

        {/* Scrollable Report Content Area */}
        <div className={projectStyles.transcriptsSidebarCardBody}>
          <div className={styles.reportContentGrid}>
            {/* Project KPI Overview (4 Cards) */}
            <div className={styles.kpiRow}>
              {/* KPI 1: Total Study Time */}
              <div className={styles.kpiCard}>
                <div className={styles.kpiTopRow}>
                  <span className={styles.kpiLabel}>Total Study Time</span>
                  <div className={styles.kpiIconWrapper}>
                    <Clock size={16} />
                  </div>
                </div>
                <div className={styles.kpiValueRow}>
                  <span className={styles.kpiNumber}>{summary.total_time_minutes}</span>
                  <span className={styles.kpiUnit}>min</span>
                </div>
                <span className={styles.kpiSubtext}>Across {summary.total_sessions} sessions</span>
              </div>

              {/* KPI 2: Overall Quiz Accuracy */}
              <div className={styles.kpiCard}>
                <div className={styles.kpiTopRow}>
                  <span className={styles.kpiLabel}>Overall Accuracy</span>
                  <div className={styles.kpiIconWrapper}>
                    <Target size={16} />
                  </div>
                </div>
                <div className={styles.kpiValueRow}>
                  {summary.total_quizzes > 0 ? (
                    <>
                      <span className={styles.kpiNumber}>{summary.avg_accuracy_percentage}%</span>
                      <span className={styles.kpiUnit}>
                        ({summary.total_correct}/{summary.total_quizzes})
                      </span>
                    </>
                  ) : (
                    <span className={styles.kpiNumberNa}>No quizzes</span>
                  )}
                </div>
                <span className={styles.kpiSubtext}>
                  {summary.total_quizzes > 0 ? 'Project-wide retention rate' : 'No quiz questions yet'}
                </span>
              </div>

              {/* KPI 3: Topics Mastered */}
              <div className={styles.kpiCard}>
                <div className={styles.kpiTopRow}>
                  <span className={styles.kpiLabel}>Topics Mastered</span>
                  <div className={styles.kpiIconWrapper}>
                    <Award size={16} />
                  </div>
                </div>
                <div className={styles.kpiValueRow}>
                  <span className={styles.kpiNumber}>{summary.topics_mastered_count}</span>
                  <span className={styles.kpiUnit}>concepts</span>
                </div>
                <span className={styles.kpiSubtext}>Unique competencies verified</span>
              </div>

              {/* KPI 4: Total Sessions */}
              <div className={styles.kpiCard}>
                <div className={styles.kpiTopRow}>
                  <span className={styles.kpiLabel}>Total Sessions</span>
                  <div className={styles.kpiIconWrapper}>
                    <Layers size={16} />
                  </div>
                </div>
                <div className={styles.kpiValueRow}>
                  <span className={styles.kpiNumber}>{summary.total_sessions}</span>
                  <span className={styles.kpiUnit}>sessions</span>
                </div>
                <span className={styles.kpiSubtext}>Completed learning blocks</span>
              </div>
            </div>

            {/* Learning Profile Card (if profile exists) */}
            {learning_profile && (
              <div className={styles.sectionCard}>
                <div className={styles.sectionCardHeader}>
                  <div className={styles.sectionTitleGroup}>
                    <Brain size={16} className={styles.sectionHeaderIcon} />
                    <h4>Learner Profile & Adaptations</h4>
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

            {/* Project Mastered Topics & Areas for Focus */}
            <div className={styles.twoColumnSection}>
              {/* Mastered Topics */}
              <div className={styles.sectionCard}>
                <div className={styles.sectionCardHeader}>
                  <div className={styles.sectionTitleGroup}>
                    <Award size={16} className={styles.sectionHeaderIcon} />
                    <h4>Mastered Topics</h4>
                  </div>
                  <span className={styles.countPillBadge}>{allMasteredTopics.length} mastered</span>
                </div>
                <div className={styles.sectionCardBody}>
                  {allMasteredTopics.length > 0 ? (
                    <div className={styles.topicsListGroup}>
                      {allMasteredTopics.map((topic, idx) => (
                        <div key={idx} className={styles.topicRow}>
                          <CheckCircle2 size={16} className={styles.topicIcon} />
                          <span className={styles.topicText}>{topic}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className={styles.emptyTopics}>
                      <BookOpen size={22} />
                      <p>No mastered topics recorded yet.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Topics for Review / Misconceptions */}
              <div className={styles.sectionCard}>
                <div className={styles.sectionCardHeader}>
                  <div className={styles.sectionTitleGroup}>
                    <AlertCircle size={16} className={styles.sectionHeaderIcon} />
                    <h4>Areas for Review & Misconceptions</h4>
                  </div>
                  <span className={styles.countPillBadge}>
                    {allReviewTopics.length + misconceptions.length} items
                  </span>
                </div>
                <div className={styles.sectionCardBody}>
                  {allReviewTopics.length > 0 || misconceptions.length > 0 ? (
                    <div className={styles.topicsListGroup}>
                      {allReviewTopics.map((topic, idx) => (
                        <div key={`r-${idx}`} className={styles.topicRow}>
                          <AlertCircle size={16} className={styles.topicIcon} />
                          <span className={styles.topicText}>{topic}</span>
                        </div>
                      ))}
                      {misconceptions.map((misc, idx) => (
                        <div key={`m-${idx}`} className={styles.topicRow}>
                          <AlertTriangle size={16} className={styles.topicIcon} />
                          <span className={styles.topicText}>{misc}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className={styles.emptyTopics}>
                      <CheckCircle2 size={22} />
                      <p>No unresolved misconceptions or review topics recorded.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Session-by-Session Learning History */}
            <div className={styles.sectionCard}>
              <div className={styles.sectionCardHeader}>
                <div className={styles.sectionTitleGroup}>
                  <Calendar size={16} className={styles.sectionHeaderIcon} />
                  <h4>Session Breakdown History</h4>
                </div>
                <span className={styles.countPillBadge}>{session_reports.length} sessions</span>
              </div>

              <div className={styles.sectionCardBody}>
                {session_reports.length > 0 ? (
                  <div className={styles.sessionHistoryList}>
                    {session_reports.map((s) => (
                      <div key={s.session_id} className={styles.sessionHistoryCard}>
                        <div className={styles.sessionHistoryHeader}>
                          <div className={styles.sessionHistoryTitleGroup}>
                            <h5 className={styles.sessionHistoryTitle}>{s.session_name}</h5>
                            <span className={styles.sessionHistoryDate}>
                              {new Date(s.created_at).toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </span>
                          </div>
                          <div className={styles.sessionHistoryMetaRow}>
                            <span className={styles.sessionHistoryDuration}>
                              <Clock size={13} />
                              {s.duration_minutes} min
                            </span>
                            {s.quiz_total > 0 && (
                              <span className={styles.sessionHistoryAccuracy}>
                                <Target size={13} />
                                {Math.round((s.quiz_correct / s.quiz_total) * 100)}% ({s.quiz_correct}/{s.quiz_total})
                              </span>
                            )}
                          </div>
                        </div>

                        {s.summary && (
                          <p className={styles.sessionHistorySummary}>{s.summary}</p>
                        )}

                        {s.key_takeaways && (
                          <div className={styles.sessionTakeawaysBox}>
                            <div className={styles.takeawaysHeader}>
                              <Sparkles size={13} />
                              <span>Takeaways</span>
                            </div>
                            <p className={styles.takeawaysText}>{s.key_takeaways}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className={styles.emptyTopics}>
                    <Layers size={22} />
                    <p>No completed sessions found for the selected time filter.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
