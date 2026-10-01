'use client';

import React, { useMemo } from 'react';
import {
  BarChart3,
  X,
  CheckCircle2,
  XCircle,
  Clock,
  Award,
  Play,
  FileCheck,
  TrendingUp,
  Loader2,
} from 'lucide-react';
import { QuizSummary, QuizStatus } from '@/core/interfaces/quiz.interface';
import styles from './QuizPerformanceProfilerModal.module.css';

export interface QuizPerformanceProfilerModalProps {
  isOpen: boolean;
  onClose: () => void;
  quizzes: QuizSummary[];
  onTakeQuiz: (quizId: string) => void;
  onViewDetails: (quiz: QuizSummary) => void;
}

export const QuizPerformanceProfilerModal: React.FC<QuizPerformanceProfilerModalProps> = ({
  isOpen,
  onClose,
  quizzes,
  onTakeQuiz,
  onViewDetails,
}) => {
  const [solvingQuizId, setSolvingQuizId] = React.useState<string | null>(null);
  const readyQuizzes = useMemo(() => {
    return quizzes.filter((q) => q.status === QuizStatus.READY);
  }, [quizzes]);

  const attemptedQuizzes = useMemo(() => {
    return readyQuizzes.filter((q) => q.is_completed || q.has_completed_once || q.score !== null);
  }, [readyQuizzes]);

  // Compute analytics
  const analytics = useMemo(() => {
    let totalQuestionsAttempted = 0;
    let totalCorrectAnswers = 0;

    attemptedQuizzes.forEach((q) => {
      const qTotal = q.total_questions || q.max_questions || 10;
      const qScore = q.score ?? 0;
      totalQuestionsAttempted += qTotal;
      totalCorrectAnswers += qScore;
    });

    const totalIncorrectAnswers = totalQuestionsAttempted - totalCorrectAnswers;
    const overallAccuracyPct =
      totalQuestionsAttempted > 0
        ? Math.round((totalCorrectAnswers / totalQuestionsAttempted) * 100)
        : 0;

    return {
      totalQuizzes: readyQuizzes.length,
      completedQuizzesCount: attemptedQuizzes.length,
      totalQuestionsAttempted,
      totalCorrectAnswers,
      totalIncorrectAnswers,
      overallAccuracyPct,
    };
  }, [readyQuizzes, attemptedQuizzes]);

  if (!isOpen) return null;

  const formatDate = (isoString?: string) => {
    if (!isoString) return '—';
    try {
      return new Date(isoString).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return '—';
    }
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose} role="dialog" aria-modal="true">
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        {/* Mobile Sheet Grab Handle */}
        <div className={styles.sheetGrabHandle} />

        {/* Header */}
        <div className={styles.modalHeader}>
          <div className={styles.headerLeft}>
            <div className={styles.headerIconBadge}>
              <BarChart3 size={20} />
            </div>
            <div className={styles.headerTitleCol}>
              <h3 className={styles.modalTitle}>Performance Profiler</h3>
              <span className={styles.modalSubtitle}>
                Diagnostic scoring, accuracy metrics, and question analytics
              </span>
            </div>
          </div>
          <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className={styles.modalBody}>
          {/* KPI Analytics Row */}
          <div className={styles.kpiGrid}>
            <div className={styles.kpiCard}>
              <div className={styles.kpiHeader}>
                <span className={styles.kpiLabel}>Quizzes Solved</span>
                <Award size={16} />
              </div>
              <h4 className={styles.kpiValue}>
                {analytics.completedQuizzesCount} / {analytics.totalQuizzes}
              </h4>
              <span className={styles.kpiSubtext}>Completed assessments</span>
            </div>

            <div className={styles.kpiCard}>
              <div className={styles.kpiHeader}>
                <span className={styles.kpiLabel}>Questions Solved</span>
                <CheckCircle2 size={16} />
              </div>
              <h4 className={styles.kpiValue}>{analytics.totalQuestionsAttempted}</h4>
              <span className={styles.kpiSubtext}>Total answered</span>
            </div>

            <div className={styles.kpiCard}>
              <div className={styles.kpiHeader}>
                <span className={styles.kpiLabel}>Overall Accuracy</span>
                <TrendingUp size={16} />
              </div>
              <h4 className={styles.kpiValue}>{analytics.overallAccuracyPct}%</h4>
              <span className={styles.kpiSubtext}>Average score rate</span>
            </div>

            <div className={styles.kpiCard}>
              <div className={styles.kpiHeader}>
                <span className={styles.kpiLabel}>Correct vs Wrong</span>
                <XCircle size={16} />
              </div>
              <h4 className={styles.kpiValue}>
                {analytics.totalCorrectAnswers} / {analytics.totalIncorrectAnswers}
              </h4>
              <span className={styles.kpiSubtext}>Correct • Mistakes</span>
            </div>
          </div>

          {/* Detailed Table Section */}
          <div className={styles.tableSection}>
            <h4 className={styles.tableSectionTitle}>Assessed MCQ Quizzes</h4>
            {readyQuizzes.length === 0 ? (
              <div className={styles.tableWrapper}>
                <div className={styles.emptyState}>
                  <p>No MCQ quizzes found in this workspace.</p>
                </div>
              </div>
            ) : (
              <>
                {/* Desktop Table View */}
                <div className={`${styles.tableWrapper} ${styles.desktopTableWrapper}`}>
                  <table className={styles.profilerTable}>
                    <thead>
                      <tr>
                        <th>Quiz Name</th>
                        <th>Difficulty</th>
                        <th>Correct / Total</th>
                        <th>Accuracy</th>
                        <th>Date</th>
                        <th className={styles.actionTh}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {readyQuizzes.map((q) => {
                        const isAttempted = q.is_completed || q.has_completed_once || q.score !== null;
                        const qTotal = q.total_questions || q.max_questions || 10;
                        const score = q.score ?? 0;
                        const pct = q.percentage ?? (isAttempted ? Math.round((score / qTotal) * 100) : null);

                        let accuracyClass = styles.accuracyNotAttempted;
                        if (pct !== null) {
                          if (pct >= 80) accuracyClass = styles.accuracyHigh;
                          else if (pct >= 50) accuracyClass = styles.accuracyMedium;
                          else accuracyClass = styles.accuracyLow;
                        }

                        return (
                          <tr key={q.id}>
                            <td>
                              <div className={styles.quizTitleCol}>
                                <span className={styles.quizTitleText}>{q.title}</span>
                                {q.prompt && (
                                  <span className={styles.quizTopicText}>
                                    {q.prompt.length > 55 ? `${q.prompt.slice(0, 55)}...` : q.prompt}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td>
                              <span className={styles.difficultyTag}>{q.difficulty}</span>
                            </td>
                            <td>
                              <span className={styles.scorePill}>
                                {isAttempted ? `${score} / ${qTotal}` : `— / ${qTotal}`}
                              </span>
                            </td>
                            <td>
                              <span className={`${styles.accuracyBadge} ${accuracyClass}`}>
                                {pct !== null ? `${pct}%` : 'Unsolved'}
                              </span>
                            </td>
                            <td>
                              <span className={styles.kpiSubtext}>{formatDate(q.created_at)}</span>
                            </td>
                            <td className={styles.actionTd}>
                              <button
                                type="button"
                                className={styles.actionBtn}
                                disabled={solvingQuizId === q.id}
                                onClick={() => {
                                  if (isAttempted) {
                                    onClose();
                                    onViewDetails(q);
                                  } else {
                                    setSolvingQuizId(q.id);
                                    onTakeQuiz(q.id);
                                  }
                                }}
                              >
                                {isAttempted ? (
                                  <>
                                    <FileCheck size={12} />
                                    <span>Review</span>
                                  </>
                                ) : solvingQuizId === q.id ? (
                                  <>
                                    <Loader2 size={12} className={styles.spinningIcon} />
                                    <span>Loading...</span>
                                  </>
                                ) : (
                                  <>
                                    <Play size={12} fill="currentColor" />
                                    <span>Solve</span>
                                  </>
                                )}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Responsive Cards List */}
                <div className={styles.mobileCardsList}>
                  {readyQuizzes.map((q) => {
                    const isAttempted = q.is_completed || q.has_completed_once || q.score !== null;
                    const qTotal = q.total_questions || q.max_questions || 10;
                    const score = q.score ?? 0;
                    const pct = q.percentage ?? (isAttempted ? Math.round((score / qTotal) * 100) : null);

                    let accuracyClass = styles.accuracyNotAttempted;
                    if (pct !== null) {
                      if (pct >= 80) accuracyClass = styles.accuracyHigh;
                      else if (pct >= 50) accuracyClass = styles.accuracyMedium;
                      else accuracyClass = styles.accuracyLow;
                    }

                    return (
                      <div key={q.id} className={styles.mobileQuizCard}>
                        <div className={styles.mobileQuizCardTop}>
                          <div className={styles.mobileQuizTitleArea}>
                            <span className={styles.quizTitleText}>{q.title}</span>
                            <div className={styles.mobileBadgeRow}>
                              <span className={styles.difficultyTag}>{q.difficulty}</span>
                              <span className={`${styles.accuracyBadge} ${accuracyClass}`}>
                                {pct !== null ? `${pct}%` : 'Unsolved'}
                              </span>
                            </div>
                          </div>
                        </div>

                        {q.prompt && (
                          <p className={styles.mobileQuizPromptText}>{q.prompt}</p>
                        )}

                        <div className={styles.mobileQuizCardFooter}>
                          <div className={styles.mobileQuizStats}>
                            <span className={styles.mobileScoreText}>
                              <strong>{isAttempted ? `${score} / ${qTotal}` : `— / ${qTotal}`}</strong> correct
                            </span>
                            <span className={styles.mobileDateText}>• {formatDate(q.created_at)}</span>
                          </div>

                          <button
                            type="button"
                            className={styles.mobileActionBtn}
                            disabled={solvingQuizId === q.id}
                            onClick={() => {
                              if (isAttempted) {
                                onClose();
                                onViewDetails(q);
                              } else {
                                setSolvingQuizId(q.id);
                                onTakeQuiz(q.id);
                              }
                            }}
                          >
                            {isAttempted ? (
                              <>
                                <FileCheck size={13} />
                                <span>Review</span>
                              </>
                            ) : solvingQuizId === q.id ? (
                              <>
                                <Loader2 size={13} className={styles.spinningIcon} />
                                <span>Loading...</span>
                              </>
                            ) : (
                              <>
                                <Play size={13} fill="currentColor" />
                                <span>Solve</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
