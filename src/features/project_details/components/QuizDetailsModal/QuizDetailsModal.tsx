'use client';

import React, { useEffect, useState } from 'react';
import {
  X,
  Sparkles,
  Award,
  FileText,
  FileCheck,
  Play,
  Loader2,
  CheckCircle2,
  BookOpen,
  RotateCcw,
} from 'lucide-react';
import { QuizSummary, QuizDetailsResponse, QuizDifficulty } from '@/core/interfaces/quiz.interface';
import { projectDetailsApiService } from '../../services/project_details_api.service';
import { QuizPdfExportService } from '../../services/quiz_pdf_export.service';
import { QuizMathRenderer } from '../QuizMathRenderer/QuizMathRenderer';
import styles from './QuizDetailsModal.module.css';

export interface QuizDetailsModalProps {
  quiz: QuizSummary | null;
  projectId: string;
  projectName?: string;
  isOpen: boolean;
  onClose: () => void;
  onTakeQuiz: (quizId: string) => void;
  onRetryQuiz?: (quizId: string) => void;
  onContinueQuiz?: (quizId: string) => void;
  isRetrying?: boolean;
  isContinuing?: boolean;
}

export const QuizDetailsModal: React.FC<QuizDetailsModalProps> = ({
  quiz,
  projectId,
  projectName,
  isOpen,
  onClose,
  onTakeQuiz,
  onRetryQuiz,
  onContinueQuiz,
  isRetrying = false,
  isContinuing = false,
}) => {
  const [details, setDetails] = useState<QuizDetailsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isSolving, setIsSolving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsSolving(false);
    }
    if (isOpen && quiz && projectId) {
      let isMounted = true;
      setIsLoading(true);
      projectDetailsApiService
        .fetchQuizDetails(projectId, quiz.id)
        .then((data) => {
          if (isMounted) {
            setDetails(data);
            setIsLoading(false);
          }
        })
        .catch(() => {
          if (isMounted) {
            setIsLoading(false);
          }
        });

      return () => {
        isMounted = false;
      };
    } else {
      setDetails(null);
    }
  }, [isOpen, quiz, projectId]);

  if (!isOpen || !quiz) return null;

  const isCompletedOnce = Boolean(quiz.has_completed_once || quiz.is_completed || details?.has_completed_once || details?.is_completed);
  const totalQuestions = details?.total_questions || quiz.total_questions || quiz.max_questions;
  const scorePct = typeof quiz.percentage === 'number' ? Math.round(quiz.percentage) : details?.percentage ? Math.round(details.percentage) : null;

  const handleExportQuestionsOnly = () => {
    if (!totalQuestions || totalQuestions === 0) return;
    if (details) {
      QuizPdfExportService.exportQuizPdf({
        quiz: details,
        withAnswers: false,
        projectName,
      });
    } else {
      setIsExportingPdf(true);
      projectDetailsApiService
        .fetchQuizToTake(projectId, quiz.id)
        .then((takeData) => {
          QuizPdfExportService.exportQuizPdf({
            quiz: takeData,
            withAnswers: false,
            projectName,
          });
        })
        .finally(() => {
          setIsExportingPdf(false);
        });
    }
  };

  const handleExportWithAnswers = () => {
    if (!totalQuestions || totalQuestions === 0) return;
    if (details) {
      QuizPdfExportService.exportQuizPdf({
        quiz: details,
        withAnswers: true,
        projectName,
      });
    } else {
      setIsExportingPdf(true);
      projectDetailsApiService
        .fetchQuizDetails(projectId, quiz.id)
        .then((detailData) => {
          QuizPdfExportService.exportQuizPdf({
            quiz: detailData,
            withAnswers: true,
            projectName,
          });
        })
        .finally(() => {
          setIsExportingPdf(false);
        });
    }
  };

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose} role="dialog" aria-modal="true">
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={styles.sheetGrabHandle} />
        {/* Header */}
        <div className={styles.modalHeader}>
          <div className={styles.headerLeft}>
            <div className={styles.headerBadgeRow}>
              <span className={styles.difficultyBadge}>
                {quiz.difficulty.toUpperCase()}
              </span>
              {isCompletedOnce && (
                <span className={styles.completedBadge}>
                  <CheckCircle2 size={12} />
                  <span>Solved</span>
                </span>
              )}
            </div>
            <h2 className={styles.modalTitle}>{quiz.title}</h2>
          </div>
          <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className={styles.modalBody}>
          {isLoading ? (
            <div className={styles.loadingContainer}>
              <Loader2 size={28} className={styles.spinningLoader} />
              <span>Loading full quiz metadata...</span>
            </div>
          ) : (
            <div className={styles.detailsGrid}>
              {/* Focus / Prompt Box */}
              <div className={styles.sectionCard}>
                <div className={styles.sectionHeader}>
                  <Sparkles size={15} className={styles.sectionIcon} />
                  <span className={styles.sectionTitle}>Focus Concepts & Prompt</span>
                </div>
                <div className={styles.promptContent}>
                  <QuizMathRenderer text={quiz.prompt || 'No custom prompt specified.'} />
                </div>
              </div>

              {/* Specifications Matrix */}
              <div className={styles.sectionCard}>
                <div className={styles.sectionHeader}>
                  <BookOpen size={15} className={styles.sectionIcon} />
                  <span className={styles.sectionTitle}>Curriculum & Settings</span>
                </div>
                <div className={styles.metaRowGrid}>
                  <div className={styles.metaCol}>
                    <span className={styles.metaLabel}>Questions Count</span>
                    <span className={styles.metaValue}>{totalQuestions} Questions</span>
                  </div>
                  <div className={styles.metaCol}>
                    <span className={styles.metaLabel}>Academic Curriculum</span>
                    <span className={styles.metaValue}>{quiz.curriculum || 'Standard / General'}</span>
                  </div>
                  <div className={styles.metaCol}>
                    <span className={styles.metaLabel}>Grade Level</span>
                    <span className={styles.metaValue}>{quiz.grade_level || 'General Level'}</span>
                  </div>
                  <div className={styles.metaCol}>
                    <span className={styles.metaLabel}>Language</span>
                    <span className={styles.metaValue}>{(quiz.language || 'English').toUpperCase()}</span>
                  </div>
                </div>
              </div>

              {/* Performance Record */}
              <div className={styles.sectionCard}>
                <div className={styles.sectionHeader}>
                  <Award size={15} className={styles.sectionIcon} />
                  <span className={styles.sectionTitle}>Performance & Completion History</span>
                </div>
                <div className={styles.metaRowGrid}>
                  <div className={styles.metaCol}>
                    <span className={styles.metaLabel}>Best Score</span>
                    <span className={styles.metaValue}>
                      {scorePct !== null ? `${scorePct}% (${quiz.score ?? 0}/${totalQuestions} correct)` : 'Not yet attempted'}
                    </span>
                  </div>
                  <div className={styles.metaCol}>
                    <span className={styles.metaLabel}>Answer Sheet Status</span>
                    <span className={styles.metaValue}>
                      <span className={styles.unlockedText}>✓ Available (Full Key & Explanations)</span>
                    </span>
                  </div>
                  <div className={styles.metaCol}>
                    <span className={styles.metaLabel}>Created Date</span>
                    <span className={styles.metaValue}>{formatDate(quiz.created_at)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className={styles.modalFooter}>
          <div className={styles.footerExportGroup}>
            <button
              type="button"
              className={styles.exportBtnSecondary}
              onClick={handleExportQuestionsOnly}
              disabled={isExportingPdf || !totalQuestions || totalQuestions === 0}
              title="Export printable practice test without answers"
            >
              <FileText size={14} />
              <span className={styles.btnLabelDesktop}>Export Worksheet (PDF)</span>
              <span className={styles.btnLabelMobile}>Worksheet (PDF)</span>
            </button>

            <button
              type="button"
              className={styles.exportBtnSecondary}
              onClick={handleExportWithAnswers}
              disabled={isExportingPdf || !totalQuestions || totalQuestions === 0}
              title="Export full test with answer key and explanations"
            >
              <FileCheck size={14} />
              <span className={styles.btnLabelDesktop}>Export with Answers (PDF)</span>
              <span className={styles.btnLabelMobile}>With Answers (PDF)</span>
            </button>
          </div>

          <div className={styles.footerActionRight}>
            {quiz.status === 'failed' && onRetryQuiz ? (
              <button
                type="button"
                className={styles.startQuizPrimaryBtn}
                onClick={() => {
                  onClose();
                  onRetryQuiz(quiz.id);
                }}
                disabled={isRetrying}
              >
                <RotateCcw size={15} />
                <span>{isRetrying ? 'Retrying Generation...' : 'Retry Generation'}</span>
              </button>
            ) : (
              <>
                {quiz.status === 'ready' && totalQuestions < quiz.max_questions && onContinueQuiz && (
                  <button
                    type="button"
                    className={styles.continueModalBtn}
                    onClick={() => {
                      onClose();
                      onContinueQuiz(quiz.id);
                    }}
                    disabled={isContinuing}
                    title={`Generate the remaining ${quiz.max_questions - totalQuestions} questions`}
                  >
                    <Sparkles size={14} className={isContinuing ? styles.spinningLoader : ''} />
                    <span>{isContinuing ? 'Generating...' : 'Continue Generating'}</span>
                  </button>
                )}
                <button
                  type="button"
                  className={styles.startQuizPrimaryBtn}
                  onClick={() => {
                    setIsSolving(true);
                    onTakeQuiz(quiz.id);
                  }}
                  disabled={quiz.status !== 'ready' || isSolving}
                >
                  {isSolving ? (
                    <>
                      <Loader2 size={15} className={styles.spinningLoader} />
                      <span>Opening Quiz...</span>
                    </>
                  ) : (
                    <>
                      <Play size={15} fill="currentColor" />
                      <span>{isCompletedOnce ? 'Practice Again' : 'Start Practice Quiz'}</span>
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
