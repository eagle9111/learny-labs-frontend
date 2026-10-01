'use client';

import React from 'react';
import {
  Flame,
  Zap,
  Clock,
  Shuffle,
  Check,
  X,
  Lock,
  ArrowRight,
  ArrowLeft,
  Plus,
  BarChart3,
  Sparkles,
} from 'lucide-react';
import { MultiSelect, MultiSelectOption } from '@/core/shared/components/MultiSelect/MultiSelect';
import { QuizSummary } from '@/core/interfaces/quiz.interface';
import { Session } from '@/core/interfaces/session.interface';
import { useHardcoreQuizLauncher } from '../../hooks/useHardcoreQuizLauncher';
import styles from './HardcoreQuizLauncherModal.module.css';

export interface HardcoreQuizLauncherModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
  quizzes: QuizSummary[];
  sessions?: Session[];
  onLaunch: (selectedQuizIds: string[]) => void;
  onCreateQuiz?: () => void;
}

export const HardcoreQuizLauncherModal: React.FC<HardcoreQuizLauncherModalProps> = ({
  isOpen,
  onClose,
  quizzes,
  onLaunch,
  onCreateQuiz,
}) => {
  const {
    step,
    readyQuizzes,
    isUnlocked,
    selectedQuizIds,
    estimatedPoolQuestions,
    cappedQuestionsCount,
    estimatedTimeMinutes,
    setSelectedQuizIds,
    toggleSelectAll,
    goToNextStep,
    goToPrevStep,
    handleStart,
  } = useHardcoreQuizLauncher({
    isOpen,
    quizzes,
    onLaunch,
    onClose,
  });

  if (!isOpen) return null;

  const quizOptions: MultiSelectOption[] = readyQuizzes.map(quiz => ({
    value: quiz.id,
    label: quiz.title,
    meta: `${quiz.total_questions || quiz.max_questions || 10} Qs · ${(quiz.difficulty || 'medium').toUpperCase()}`
  }));

  return (
    <div className={styles.modalOverlay} onClick={onClose} role="dialog" aria-modal="true">
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        {/* Mobile Sheet Grab Handle */}
        <div className={styles.sheetGrabHandle} />

        {/* Header */}
        <div className={styles.modalHeader}>
          <div className={styles.modalHeaderTitleGroup}>
            <div className={styles.modalHeaderIconBadge}>
              <Flame size={18} />
            </div>
            <div>
              <h2 className={styles.modalTitle}>Hardcore Challenge</h2>
              <span className={styles.modalSubtitle}>
                Step {step} of 2 • {step === 1 ? 'Challenge Overview' : 'Quiz Selection'}
              </span>
            </div>
          </div>
          <button type="button" className={styles.modalCloseBtn} onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {/* Wizard Step Indicator */}
        <div className={styles.stepsContainer}>
          <div
            className={`${styles.stepItem} ${step === 1 ? styles.stepActive : ''
              } ${step > 1 ? styles.stepCompleted : ''}`}
          >
            <div className={styles.stepNumber}>
              {step > 1 ? <Check size={12} /> : '1'}
            </div>
            <span>Overview</span>
          </div>

          <div
            className={`${styles.stepSeparator} ${step > 1 ? styles.stepCompletedSeparator : ''
              }`}
          />

          <div
            className={`${styles.stepItem} ${step === 2 ? styles.stepActive : ''
              }`}
          >
            <div className={styles.stepNumber}>2</div>
            <span>Selection</span>
          </div>
        </div>

        {/* Body */}
        <div className={styles.modalScrollBody}>
          {step === 1 ? (
            /* ====== STEP 1: Overview ====== */
            <div className={styles.formSection}>
              {/* Compact 2x2 Feature Grid */}
              <div className={styles.featureGrid}>
                <div className={styles.featureItem}>
                  <div className={styles.featureIcon}>
                    <Zap size={15} />
                  </div>
                  <span className={styles.featureLabel}>Auto-Advance</span>
                  <span className={styles.featureHint}>Instant lock & advance</span>
                </div>

                <div className={styles.featureItem}>
                  <div className={styles.featureIcon}>
                    <Clock size={15} />
                  </div>
                  <span className={styles.featureLabel}>Solve Timer</span>
                  <span className={styles.featureHint}>Per-question countdown</span>
                </div>

                <div className={styles.featureItem}>
                  <div className={styles.featureIcon}>
                    <Shuffle size={15} />
                  </div>
                  <span className={styles.featureLabel}>Adaptive Mix</span>
                  <span className={styles.featureHint}>Weakness-prioritized pool</span>
                </div>

                <div className={styles.featureItem}>
                  <div className={styles.featureIcon}>
                    <BarChart3 size={15} />
                  </div>
                  <span className={styles.featureLabel}>Speed Analytics</span>
                  <span className={styles.featureHint}>Time & accuracy insights</span>
                </div>
              </div>

              {/* How It Works */}
              <div className={styles.infoCard}>
                <span className={styles.infoCardLabel}>How It Works</span>
                <p className={styles.infoCardText}>
                  Up to 30 questions are pooled from your quizzes, shuffled and weighted towards
                  concepts you previously struggled with. Each question has a calibrated countdown,
                  and expired questions auto-skip as incorrect.
                </p>
              </div>
            </div>
          ) : (
            /* ====== STEP 2: Quiz Selection ====== */
            <div className={styles.formSection}>
              <div className={styles.selectionHeaderRow}>
                <span className={styles.fieldLabel}>Select Quizzes</span>
              </div>

              {/* Custom Searchable Multi-Select */}
              <div className={styles.searchableSelectContainer}>
                <MultiSelect
                  options={quizOptions}
                  value={selectedQuizIds}
                  onChange={(newSelectedIds) => {
                    setSelectedQuizIds(newSelectedIds);
                  }}
                  placeholder="Choose quizzes..."
                />
              </div>

              {/* Pool Summary */}
              <div className={styles.poolSummary}>
                <div className={styles.poolSummaryLeft}>
                  <Sparkles size={14} className={styles.poolSummaryIcon} />
                  <span className={styles.poolSummaryText}>
                    {cappedQuestionsCount} questions · ~{estimatedTimeMinutes} min
                  </span>
                </div>
                <span className={styles.poolSummaryBadge}>
                  {selectedQuizIds.length} quiz{selectedQuizIds.length !== 1 ? 'zes' : ''}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className={styles.modalFooter}>
          {step === 1 ? (
            !isUnlocked ? (
              onCreateQuiz ? (
                <button
                  type="button"
                  className={styles.primaryBtn}
                  onClick={() => {
                    onClose();
                    onCreateQuiz();
                  }}
                >
                  <Lock size={14} />
                  <span>Create Quiz to Unlock</span>
                  <span className={styles.btnCountBadge}>{readyQuizzes.length}/3 Quizzes</span>
                </button>
              ) : (
                <button type="button" className={styles.secondaryBtn} onClick={onClose}>
                  <Lock size={14} />
                  <span>Locked ({readyQuizzes.length}/3 Quizzes)</span>
                </button>
              )
            ) : (
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={goToNextStep}
              >
                <span>Select Quizzes</span>
                <ArrowRight size={15} strokeWidth={2.5} />
              </button>
            )
          ) : (
            <div className={styles.footerDualRow}>
              <button type="button" className={styles.backBtn} onClick={goToPrevStep}>
                <ArrowLeft size={15} />
                <span>Back</span>
              </button>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={handleStart}
                disabled={selectedQuizIds.length === 0 || estimatedPoolQuestions === 0}
              >
                <Zap size={15} fill="currentColor" />
                <span>Start Challenge</span>
                <ArrowRight size={15} strokeWidth={2.5} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
