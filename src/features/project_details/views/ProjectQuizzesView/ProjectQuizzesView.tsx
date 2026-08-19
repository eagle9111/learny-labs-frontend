'use client';

import React from 'react';
import { ListChecks, Sparkles, Loader2, Plus } from 'lucide-react';
import { useProjectQuizzes } from '../../hooks/useProjectQuizzes';
import { QuizCard } from '../../components/QuizCard/QuizCard';
import globalStyles from '../ProjectViews.module.css';
import styles from './ProjectQuizzesView.module.css';

export const ProjectQuizzesView: React.FC = () => {
  const {
    project,
    quizzes,
    isLoading,
    isDeletingId,
    openCreateModal,
    openTakeModal,
    handleDeleteQuiz,
  } = useProjectQuizzes();

  if (!project) return null;

  return (
    <div className={globalStyles.transcriptsTabContent}>
      <div className={globalStyles.transcriptsSidebarCard}>
        {/* Unified Top Header Bar (Clean title without redundant generate button) */}
        <div className={globalStyles.mediaUnifiedHeader}>
          <div className={globalStyles.mediaHeaderTitleSection}>
            <div className={globalStyles.mediaHeaderIconBadge}>
              <ListChecks size={18} />
            </div>
            <div className={globalStyles.mediaHeaderMeta}>
              <h3 className={globalStyles.mediaHeaderHeading}>MCQ Quizzes</h3>
              <span className={globalStyles.mediaHeaderSubtext}>
                Formative practice assessments and AI-grounded quizzes for {project.name}
              </span>
            </div>
          </div>
        </div>

        {/* Content Body Area */}
        <div className={globalStyles.transcriptsSidebarCardBody}>
          {isLoading && quizzes.length === 0 ? (
            <div className={styles.loadingContainer}>
              <Loader2 size={32} className={styles.spinningLoader} />
              <p>Loading project quizzes...</p>
            </div>
          ) : quizzes.length === 0 ? (
            <div className={styles.emptyContainer}>
              <div className={styles.emptyIconCircle}>
                <Sparkles size={28} />
              </div>
              <h3 className={styles.emptyTitle}>No MCQ Quizzes Created Yet</h3>
              <p className={styles.emptyDescription}>
                Generate interactive multiple-choice practice quizzes grounded in your sessions and study materials for{' '}
                <strong className={styles.highlightText}>{project.name}</strong>.
              </p>

              <div className={styles.emptyActionsRow}>
                <button
                  type="button"
                  className={styles.emptyActionBtnPrimary}
                  onClick={openCreateModal}
                >
                  <Plus size={15} />
                  <span>Create First MCQ Quiz</span>
                </button>
              </div>
            </div>
          ) : (
            <div className={styles.quizzesContainer}>
              <div className={styles.quizzesGrid}>
                {quizzes.map((quiz) => (
                  <QuizCard
                    key={quiz.id}
                    quiz={quiz}
                    onTakeQuiz={openTakeModal}
                    onDeleteQuiz={handleDeleteQuiz}
                    isDeleting={isDeletingId === quiz.id}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
