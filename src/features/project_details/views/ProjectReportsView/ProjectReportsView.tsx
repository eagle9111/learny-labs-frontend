'use client';

import React from 'react';
import { useProjectDetailsStore } from '../../store/projectDetailsStore';
import { Loader2, Clock, Target, AlertTriangle, BookOpen, FileText, PieChart } from 'lucide-react';
import { Select } from '@/core/shared/components/Select/Select';
import { useProjectReports } from '../../hooks/useProjectReports';
import styles from './ProjectReportsView.module.css';

export const ProjectReportsView = () => {
  const project = useProjectDetailsStore(state => state.project);
  const {
    selectedSessionId,
    setSelectedSessionId,
    data,
    isLoading,
    error,
  } = useProjectReports(project);

  if (!project) return null;

  if (isLoading) {
    return (
      <div className={styles.loadingContainer}>
        <Loader2 size={32} className="animate-spin" />
        <p>Analyzing learning data...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className={styles.container}>
        <div className={styles.emptyState}>
          <AlertTriangle size={32} className={styles.emptyStateIcon} style={{ color: 'var(--color-status-error)' }} />
          <p>{error || "No data available."}</p>
        </div>
      </div>
    );
  }

  const selectedReport = data.session_reports.find(r => r.session_id === selectedSessionId);

  return (
    <div className={styles.container}>
      {/* Unified Header & Session Select */}
      <div className={`${styles.unifiedHeader} ${styles.fadeIn}`}>
        <div className={styles.headerTitleSection}>
          <div className={styles.headerIconBadge}>
            <PieChart size={24} className={styles.pulseIcon} />
          </div>
          <div className={styles.headerMeta}>
            <h2 className={styles.headerHeading}>Session Report</h2>
            <span className={styles.headerSubtext}>
              Detailed analytics and insights for the selected session
            </span>
          </div>
        </div>

        <div className={styles.headerControlsSection}>
          <div className={styles.sessionSelectWrapper}>
            <Select
              options={[
                { value: '', label: 'Select session...' },
                ...data.session_reports.map(r => ({
                  value: r.session_id,
                  label: `${r.session_name} (${new Date(r.created_at).toLocaleDateString()})`
                }))
              ]}
              value={selectedSessionId}
              onChange={(e) => setSelectedSessionId(e.target.value)}
              searchable={false}
            />
          </div>
        </div>
      </div>

      {!selectedReport ? (
        <div className={`${styles.emptyState} ${styles.fadeIn}`}>
          <div className={styles.emptyStateIconWrapper}>
            <PieChart size={48} className={styles.emptyStateIcon} />
            <div className={styles.glowEffect}></div>
          </div>
          <p className={styles.emptyStateText}>Please select a session to view its report.</p>
        </div>
      ) : (
        <>
          {/* Bento Box Hero Metrics */}
          <div className={`${styles.heroMetrics} ${styles.stagger1}`}>
            <div className={styles.metricCard}>
              <div className={styles.metricIconWrapper}>
                <Clock size={24} className={styles.metricIcon} />
              </div>
              <span className={styles.metricLabel}>Duration</span>
              <span className={styles.metricValue}>
                <span className={styles.metricNumber}>{selectedReport.duration_minutes}</span>
                <span className={styles.metricUnit}>min</span>
              </span>
            </div>
            
            <div className={styles.metricCard}>
              <div className={styles.metricIconWrapper}>
                <Target size={24} className={styles.metricIcon} />
              </div>
              <span className={styles.metricLabel}>Quiz Accuracy</span>
              {selectedReport.quiz_total > 0 ? (
                <div className={styles.accuracyWrapper}>
                  <svg className={styles.circularChart} viewBox="0 0 36 36">
                    <path
                      className={styles.circleBg}
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className={styles.circle}
                      strokeDasharray={`${Math.round((selectedReport.quiz_correct / selectedReport.quiz_total) * 100)}, 100`}
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className={styles.percentage}>
                    {Math.round((selectedReport.quiz_correct / selectedReport.quiz_total) * 100)}%
                  </div>
                </div>
              ) : (
                <span className={styles.metricValue}>N/A</span>
              )}
            </div>

            <div className={styles.metricCard}>
              <div className={styles.metricIconWrapper}>
                <BookOpen size={24} className={styles.metricIcon} />
              </div>
              <span className={styles.metricLabel}>Topics Mastered</span>
              <span className={styles.metricValue}>
                <span className={styles.metricNumber}>
                  {selectedReport.topics_mastered ? selectedReport.topics_mastered.split(',').filter(x => x.trim()).length : 0}
                </span>
              </span>
            </div>
          </div>

          <div className={styles.reportContent}>
            {/* Main Column */}
            <div className={`${styles.mainColumn} ${styles.stagger2}`}>
              {selectedReport.summary && (
                <div className={styles.infoCard}>
                  <div className={styles.cardHeader}>
                    <div className={styles.cardIconWrapper}>
                      <FileText size={20} className={styles.cardIcon} />
                    </div>
                    <h3 className={styles.cardTitle}>Session Summary</h3>
                  </div>
                  <p className={styles.cardText}>{selectedReport.summary}</p>
                </div>
              )}

              {selectedReport.key_takeaways && (
                <div className={styles.infoCard}>
                  <div className={styles.cardHeader}>
                    <div className={styles.cardIconWrapper}>
                      <Target size={20} className={styles.cardIcon} />
                    </div>
                    <h3 className={styles.cardTitle}>Key Takeaways</h3>
                  </div>
                  <p className={styles.cardText}>{selectedReport.key_takeaways}</p>
                </div>
              )}
            </div>

            {/* Side Column */}
            <div className={`${styles.sideColumn} ${styles.stagger3}`}>
              <div className={styles.infoCard}>
                <div className={styles.cardHeader}>
                  <div className={styles.cardIconWrapper}>
                    <BookOpen size={20} className={styles.cardIcon} />
                  </div>
                  <h3 className={styles.cardTitle}>Topics Breakdown</h3>
                </div>

                {selectedReport.topics_mastered && (
                  <div className={styles.topicsGroup}>
                    <h4 className={styles.topicsGroupTitle}>Mastered</h4>
                    <div className={styles.topicsList}>
                      {selectedReport.topics_mastered.split(',').map((t, i) => t.trim() && (
                        <span key={`m-${i}`} className={`${styles.topicTag} ${styles.topicTagMastered}`}>
                          {t.trim()} <span className={styles.tagIcon}>✓</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedReport.topics_for_review && (
                  <div className={styles.topicsGroup}>
                    <h4 className={styles.topicsGroupTitle}>Needs Review</h4>
                    <div className={styles.topicsList}>
                      {selectedReport.topics_for_review.split(',').map((t, i) => t.trim() && (
                        <span key={`r-${i}`} className={`${styles.topicTag} ${styles.topicTagReview}`}>
                          {t.trim()} <span className={styles.tagIcon}>⚠</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedReport.topics_covered && (
                  <div className={styles.topicsGroup}>
                    <h4 className={styles.topicsGroupTitle}>Covered</h4>
                    <div className={styles.topicsList}>
                      {selectedReport.topics_covered.split(',').map((t, i) => t.trim() && (
                        <span key={`c-${i}`} className={styles.topicTag}>
                          {t.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {!selectedReport.topics_mastered && !selectedReport.topics_for_review && !selectedReport.topics_covered && (
                  <p className={styles.cardText}>No topics data recorded for this session.</p>
                )}
              </div>

              {selectedReport.suggested_next_steps && (
                <div className={`${styles.infoCard} ${styles.highlightCard}`}>
                  <div className={styles.cardHeader}>
                    <div className={`${styles.cardIconWrapper} ${styles.cardIconWrapperHighlight}`}>
                      <AlertTriangle size={20} className={styles.cardIcon} />
                    </div>
                    <h3 className={styles.cardTitle}>Next Steps</h3>
                  </div>
                  <p className={styles.cardText}>{selectedReport.suggested_next_steps}</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
