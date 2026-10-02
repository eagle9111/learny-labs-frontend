'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  MoreVertical,
  Play,
  RotateCcw,
  Info,
  Award,
  FileText,
  FileCheck,
  Trash2,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { QuizSummary, QuizStatus } from '@/core/interfaces/quiz.interface';
import { useQuizGeneratingState } from '../../hooks/useQuizGeneratingState';
import styles from './QuizCard.module.css';

export interface QuizCardProps {
  quiz: QuizSummary;
  onTakeQuiz: (quizId: string, initialView?: 'take' | 'results') => void;
  onViewDetails: (quiz: QuizSummary) => void;
  onExportPdf: (quiz: QuizSummary, withAnswers: boolean) => void;
  onDeleteQuiz: (quizId: string, quizTitle?: string) => void;
  onRetryQuiz?: (quizId: string) => void;
  onContinueQuiz?: (quizId: string) => void;
  isDeleting?: boolean;
  isRetrying?: boolean;
  isContinuing?: boolean;
  isSolving?: boolean;
}

export const QuizCard: React.FC<QuizCardProps> = ({
  quiz,
  onTakeQuiz,
  onViewDetails,
  onExportPdf,
  onDeleteQuiz,
  onRetryQuiz,
  onContinueQuiz,
  isDeleting = false,
  isRetrying = false,
  isContinuing = false,
  isSolving = false,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLocalSolving, setIsLocalSolving] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const isSolvingActive = isSolving || isLocalSolving;

  const handleTakeQuiz = (initialView?: 'take' | 'results') => {
    setIsLocalSolving(true);
    onTakeQuiz(quiz.id, initialView);
  };

  const isGenerating = quiz.status === QuizStatus.GENERATING || quiz.status === QuizStatus.PENDING;
  const isFailed = quiz.status === QuizStatus.FAILED;
  const isReady = quiz.status === QuizStatus.READY;
  const isCompleted = Boolean(quiz.is_completed);
  const hasCompletedOnce = Boolean(quiz.has_completed_once || quiz.is_completed);

  const scorePct = typeof quiz.percentage === 'number' ? Math.round(quiz.percentage) : null;
  const totalQuestions = quiz.total_questions || quiz.max_questions;

  const generatingState = useQuizGeneratingState(
    isGenerating,
    quiz.created_at,
    totalQuestions
  );

  // Close dropdown on click outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent | TouchEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    if (isMenuOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('touchstart', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, [isMenuOpen]);

  // Format curriculum (e.g. 'ib' -> 'IB', 'ap' -> 'AP')
  const formattedCurriculum = React.useMemo(() => {
    if (!quiz.curriculum) return null;
    const curr = quiz.curriculum.trim();
    return curr.length <= 5 ? curr.toUpperCase() : curr;
  }, [quiz.curriculum]);

  const metaParts = [
    `${totalQuestions} Questions`,
    (quiz.language || 'English').toUpperCase(),
    formattedCurriculum,
  ].filter(Boolean);

  return (
    <div
      className={`${styles.card} ${isCompleted ? styles.cardCompleted : ''} ${
        isMenuOpen ? styles.cardMenuOpen : ''
      }`}
    >
      {/* Top Header Row: Title & Actions */}
      <div className={styles.cardHeader}>
        <div className={styles.titleContainer}>
          <h4 className={styles.quizTitle} title={quiz.title}>
            {quiz.title}
          </h4>
        </div>

        <div className={styles.rightActions}>
          {isCompleted && scorePct !== null && (
            <div className={styles.scoreTag} title={`Score: ${scorePct}%`}>
              <CheckCircle2 size={12} />
              <span>{scorePct}%</span>
            </div>
          )}

          {/* 3-Dots Options Menu */}
          <div className={styles.menuWrapper} ref={menuRef}>
            <button
              type="button"
              className={styles.menuTriggerBtn}
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-label="Quiz options"
              aria-expanded={isMenuOpen}
            >
              <MoreVertical size={16} />
            </button>

            {isMenuOpen && (
              <div className={styles.dropdownMenu}>
                {/* 1. View Full Details */}
                <button
                  type="button"
                  className={styles.menuItem}
                  onClick={() => {
                    setIsMenuOpen(false);
                    onViewDetails(quiz);
                  }}
                  disabled={!isReady}
                  title={isGenerating ? 'Details unavailable while generating questions' : undefined}
                >
                  <Info size={14} className={styles.menuItemIcon} />
                  <span>Full Details</span>
                </button>

                {/* 2. Go to Result (if completed / attempted) */}
                {hasCompletedOnce && (
                  <button
                    type="button"
                    className={styles.menuItem}
                    onClick={() => {
                      setIsMenuOpen(false);
                      handleTakeQuiz('results');
                    }}
                    disabled={isSolvingActive}
                  >
                    {isSolvingActive ? (
                      <Loader2 size={14} className={`${styles.menuItemIcon} ${styles.spinningIcon}`} />
                    ) : (
                      <Award size={14} className={styles.menuItemIcon} />
                    )}
                    <span>Go to Results</span>
                  </button>
                )}

                {/* 3. Export Questions PDF */}
                <button
                  type="button"
                  className={styles.menuItem}
                  onClick={() => {
                    setIsMenuOpen(false);
                    onExportPdf(quiz, false);
                  }}
                  disabled={!isReady || !totalQuestions || totalQuestions === 0}
                >
                  <FileText size={14} className={styles.menuItemIcon} />
                  <span>Export Worksheet (PDF)</span>
                </button>

                {/* 4. Export with Answers PDF (Always available when quiz is ready) */}
                <button
                  type="button"
                  className={styles.menuItem}
                  onClick={() => {
                    setIsMenuOpen(false);
                    onExportPdf(quiz, true);
                  }}
                  disabled={!isReady || !totalQuestions || totalQuestions === 0}
                  title="Export test with full answer key & explanations"
                >
                  <FileCheck size={14} className={styles.menuItemIcon} />
                  <span>Export with Answers</span>
                </button>

                {/* 5. Retry Generation (if failed) */}
                {isFailed && onRetryQuiz && (
                  <button
                    type="button"
                    className={styles.menuItem}
                    onClick={() => {
                      setIsMenuOpen(false);
                      onRetryQuiz(quiz.id);
                    }}
                    disabled={isRetrying}
                  >
                    <RotateCcw size={14} className={styles.menuItemIcon} />
                    <span>Retry Generation</span>
                  </button>
                )}

                {/* 5b. Continue Generating (if ready but fewer questions generated) */}
                {isReady && totalQuestions < quiz.max_questions && onContinueQuiz && (
                  <button
                    type="button"
                    className={styles.menuItem}
                    onClick={() => {
                      setIsMenuOpen(false);
                      onContinueQuiz(quiz.id);
                    }}
                    disabled={isContinuing}
                  >
                    <Sparkles size={14} className={styles.menuItemIcon} />
                    <span>Continue Generating ({totalQuestions}/{quiz.max_questions})</span>
                  </button>
                )}

                <div className={styles.menuDivider} />

                {/* 6. Delete Quiz */}
                <button
                  type="button"
                  className={`${styles.menuItem} ${styles.menuItemDanger}`}
                  onClick={() => {
                    if (isGenerating) return;
                    setIsMenuOpen(false);
                    onDeleteQuiz(quiz.id, quiz.title);
                  }}
                  disabled={isDeleting || isGenerating}
                  title={isGenerating ? 'Cannot delete quiz while generating questions' : undefined}
                >
                  <Trash2 size={14} className={styles.menuItemIconDanger} />
                  <span>Delete Quiz</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content & Compact Meta */}
      <div className={styles.cardContent}>
        <div className={styles.compactMetaRow}>
          <span>{metaParts.join(' • ')}</span>
        </div>
        {quiz.prompt && (
          <p className={styles.promptSummary} title={quiz.prompt}>
            {quiz.prompt}
          </p>
        )}
      </div>

      {/* Primary Action Button */}
      <div className={styles.cardFooter}>
        {isReady && isCompleted ? (
          <div className={styles.actionButtonGroup}>
            <button
              type="button"
              className={styles.primaryActionButton}
              onClick={() => handleTakeQuiz('take')}
              disabled={isSolvingActive}
              title="Practice this quiz again from question 1"
            >
              {isSolvingActive ? (
                <>
                  <Loader2 size={14} className={styles.spinningIcon} />
                  <span>Opening Quiz...</span>
                </>
              ) : (
                <>
                  <RotateCcw size={14} />
                  <span>Practice Again</span>
                </>
              )}
            </button>
            {totalQuestions < quiz.max_questions && onContinueQuiz && (
              <button
                type="button"
                className={styles.continueActionButton}
                onClick={() => onContinueQuiz(quiz.id)}
                disabled={isContinuing}
                title={`Generate the remaining ${quiz.max_questions - totalQuestions} questions`}
              >
                <Sparkles size={13} className={isContinuing ? styles.spinningIcon : ''} />
                <span>{isContinuing ? 'Generating...' : 'Continue Generating'}</span>
              </button>
            )}
          </div>
        ) : isReady ? (
          <div className={styles.actionButtonGroup}>
            <button
              type="button"
              className={styles.primaryActionButton}
              onClick={() => handleTakeQuiz()}
              disabled={isSolvingActive}
            >
              {isSolvingActive ? (
                <>
                  <Loader2 size={14} className={styles.spinningIcon} />
                  <span>Opening Quiz...</span>
                </>
              ) : (
                <>
                  <Play size={14} fill="currentColor" />
                  <span>Start Practice Quiz</span>
                </>
              )}
            </button>
            {totalQuestions < quiz.max_questions && onContinueQuiz && (
              <button
                type="button"
                className={styles.continueActionButton}
                onClick={() => onContinueQuiz(quiz.id)}
                disabled={isContinuing}
                title={`Generate the remaining ${quiz.max_questions - totalQuestions} questions`}
              >
                <Sparkles size={13} className={isContinuing ? styles.spinningIcon : ''} />
                <span>{isContinuing ? 'Generating...' : 'Continue Generating'}</span>
              </button>
            )}
          </div>
        ) : isGenerating ? (
          <div className={styles.generatingState}>
            <div className={styles.generatingProgressTrack}>
              <div
                className={`${styles.generatingProgressBar} ${styles[generatingState.progressClassKey]}`}
              />
            </div>
            <div className={styles.generatingContent}>
              <Loader2 size={13} className={styles.spinningIcon} />
              <span className={styles.generatingMainText}>{generatingState.loaderText}</span>
            </div>
          </div>
        ) : isFailed ? (
          <div className={styles.failedContainer}>
            <div className={styles.failedBadgeRow}>
              <AlertCircle size={13} className={styles.failedIcon} />
              <span className={styles.failedText}>Generation failed</span>
            </div>
            {onRetryQuiz && (
              <button
                type="button"
                className={styles.retryActionButton}
                onClick={() => onRetryQuiz(quiz.id)}
                disabled={isRetrying}
                title="Retry question generation"
              >
                <RotateCcw size={13} className={isRetrying ? styles.spinningIcon : ''} />
                <span>{isRetrying ? 'Retrying...' : 'Retry'}</span>
              </button>
            )}
          </div>
        ) : (
          <div className={styles.failedState}>
            <AlertCircle size={14} />
            <span>Generation failed</span>
          </div>
        )}
      </div>
    </div>
  );
};
