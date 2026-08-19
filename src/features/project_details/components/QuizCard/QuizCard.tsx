'use client';

import React from 'react';
import {
  ListChecks,
  Sparkles,
  Loader2,
  AlertCircle,
  Play,
  Trash2,
  Layers,
  Globe,
  GraduationCap,
  Clock,
  Eye,
  CheckCircle2,
  Trophy,
} from 'lucide-react';
import { QuizSummary, QuizStatus, QuizDifficulty } from '@/core/interfaces/quiz.interface';
import styles from './QuizCard.module.css';

export interface QuizCardProps {
  quiz: QuizSummary;
  onTakeQuiz: (quizId: string) => void;
  onDeleteQuiz: (quizId: string, quizTitle?: string) => void;
  isDeleting?: boolean;
}

export const QuizCard: React.FC<QuizCardProps> = ({
  quiz,
  onTakeQuiz,
  onDeleteQuiz,
  isDeleting = false,
}) => {
  const isGenerating = quiz.status === QuizStatus.GENERATING || quiz.status === QuizStatus.PENDING;
  const isReady = quiz.status === QuizStatus.READY;
  const isFailed = quiz.status === QuizStatus.FAILED;
  const isCompleted = Boolean(quiz.is_completed);

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  const getDifficultyClass = (diff: QuizDifficulty | string) => {
    switch (diff) {
      case QuizDifficulty.EASY:
        return styles.diffPillEasy;
      case QuizDifficulty.HARD:
        return styles.diffPillHard;
      case QuizDifficulty.HARDCORE:
        return styles.diffPillHardcore;
      case QuizDifficulty.MEDIUM:
      default:
        return styles.diffPillMedium;
    }
  };

  const cardClassName = [
    styles.card,
    isCompleted ? styles.cardCompleted : '',
    isGenerating ? styles.cardGenerating : '',
    isFailed ? styles.cardFailed : '',
  ]
    .filter(Boolean)
    .join(' ');

  const iconWrapperClass = [
    styles.iconWrapper,
    isCompleted ? styles.iconWrapperCompleted : '',
    isGenerating ? styles.iconWrapperGenerating : '',
    isFailed ? styles.iconWrapperFailed : '',
  ]
    .filter(Boolean)
    .join(' ');

  const scorePct = typeof quiz.percentage === 'number' ? Math.round(quiz.percentage) : null;

  return (
    <div className={cardClassName}>
      {/* Top Meta Badges Bar */}
      <div className={styles.topBadgesRow}>
        <div className={`${styles.diffPill} ${getDifficultyClass(quiz.difficulty)}`}>
          <span className={styles.diffDot} />
          <span>{quiz.difficulty.toUpperCase()}</span>
        </div>

        <div className={styles.statusBadgeWrapper}>
          {isGenerating && (
            <span className={`${styles.statusBadge} ${styles.statusGenerating}`}>
              <Loader2 size={12} className={styles.spinningIcon} />
              Generating
            </span>
          )}
          {isReady && !isCompleted && (
            <span className={`${styles.statusBadge} ${styles.statusReady}`}>
              Ready to Practice
            </span>
          )}
          {isReady && isCompleted && (
            <span className={`${styles.statusBadge} ${styles.statusCompleted}`}>
              <CheckCircle2 size={12} />
              <span>{scorePct !== null ? `${scorePct}% Score` : 'Completed'}</span>
            </span>
          )}
          {isFailed && (
            <span className={`${styles.statusBadge} ${styles.statusFailed}`}>
              Generation Failed
            </span>
          )}
        </div>
      </div>

      {/* Header Info */}
      <div className={styles.cardHeader}>
        <div className={styles.cardHeaderLeft}>
          <div className={iconWrapperClass}>
            {isGenerating ? (
              <Loader2 size={18} className={styles.spinningIcon} />
            ) : isFailed ? (
              <AlertCircle size={18} />
            ) : isCompleted ? (
              <Trophy size={18} />
            ) : (
              <ListChecks size={18} />
            )}
          </div>
          <div className={styles.titleMeta}>
            <h4 className={styles.title} title={quiz.title}>
              {quiz.title}
            </h4>
            <div className={styles.dateMeta}>
              <Clock size={11} />
              <span>{formatDate(quiz.created_at)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className={styles.cardBody}>
        <p className={styles.promptText} title={quiz.prompt}>
          {quiz.prompt}
        </p>

        {/* Metadata Tags Row */}
        <div className={styles.tagsRow}>
          <span className={styles.tagChip}>
            <Layers size={13} className={styles.tagIcon} />
            <span>{isReady ? `${quiz.total_questions} Questions` : `${quiz.max_questions} Target Qs`}</span>
          </span>

          {quiz.curriculum && (
            <span className={styles.tagChip}>
              <GraduationCap size={13} className={styles.tagIcon} />
              <span>{quiz.curriculum}</span>
            </span>
          )}

          {quiz.language && (
            <span className={styles.tagChip}>
              <Globe size={13} className={styles.tagIcon} />
              <span>{quiz.language.toUpperCase()}</span>
            </span>
          )}
        </div>

        {/* Completed Score Performance Bar */}
        {isCompleted && scorePct !== null && (
          <div className={styles.scoreBarContainer}>
            <div className={styles.scoreBarHeader}>
              <span className={styles.scoreBarLabel}>Performance Result</span>
              <span className={styles.scoreBarValue}>
                {quiz.score !== undefined && quiz.score !== null
                  ? `${quiz.score}/${quiz.total_questions} Correct (${scorePct}%)`
                  : `${scorePct}%`}
              </span>
            </div>
            <div className={styles.scoreBarTrack}>
              <div
                className={`${styles.scoreBarFill} ${
                  scorePct >= 80
                    ? styles.scoreFillMastery
                    : scorePct >= 60
                    ? styles.scoreFillPassing
                    : styles.scoreFillPractice
                }`}
                style={{ width: `${Math.min(100, Math.max(0, scorePct))}%` }}
              />
            </div>
          </div>
        )}

        {/* Shimmering Progress Bar When Generating */}
        {isGenerating && (
          <div className={styles.generatingProgressContainer}>
            <div className={styles.generatingProgressText}>
              <Sparkles size={13} className={styles.sparkleIcon} />
              <span>AI is crafting questions from your course materials...</span>
            </div>
            <div className={styles.progressBarTrack}>
              <div className={styles.progressBarFillShimmer} />
            </div>
          </div>
        )}
      </div>

      {/* Card Footer Actions */}
      <div className={styles.cardFooter}>
        {isReady && isCompleted ? (
          <button
            type="button"
            className={styles.viewResultsBtn}
            onClick={() => onTakeQuiz(quiz.id)}
          >
            <Eye size={14} />
            <span>View Results & Review</span>
          </button>
        ) : isReady ? (
          <button
            type="button"
            className={styles.takeQuizBtn}
            onClick={() => onTakeQuiz(quiz.id)}
          >
            <Play size={14} fill="currentColor" />
            <span>Start Practice Quiz</span>
          </button>
        ) : isGenerating ? (
          <span className={styles.inProgressNote}>Synthesizing quiz in background...</span>
        ) : (
          <span className={styles.failedNote}>Unable to create questions</span>
        )}

        <button
          type="button"
          className={styles.deleteBtn}
          title="Delete Quiz"
          onClick={() => onDeleteQuiz(quiz.id, quiz.title)}
          disabled={isDeleting}
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
};
