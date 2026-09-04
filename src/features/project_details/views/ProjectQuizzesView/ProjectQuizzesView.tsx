'use client';

import React, { useState } from 'react';
import { ListChecks, Loader2, Plus, BarChart3 } from 'lucide-react';
import { useProjectQuizzes } from '../../hooks/useProjectQuizzes';
import { QuizCard } from '../../components/QuizCard/QuizCard';
import { QuizDetailsModal } from '../../components/QuizDetailsModal/QuizDetailsModal';
import { QuizPerformanceProfilerModal } from '../../components/QuizPerformanceProfilerModal/QuizPerformanceProfilerModal';
import { HardcoreQuizLauncherModal } from '../../components/HardcoreQuizLauncherModal/HardcoreQuizLauncherModal';
import globalStyles from '../ProjectViews.module.css';
import styles from './ProjectQuizzesView.module.css';

export const ProjectQuizzesView: React.FC = () => {
  const [isProfilerModalOpen, setIsProfilerModalOpen] = useState<boolean>(false);

  const {
    project,
    quizzes,
    sessions,
    isLoading,
    isDeletingId,
    isRetryingId,
    selectedQuizForDetails,
    isDetailsModalOpen,
    isHardcoreModalOpen,
    openCreateModal,
    openTakeModal,
    openDetailsModal,
    closeDetailsModal,
    closeHardcoreModal,
    handleLaunchHardcore,
    handleExportPdf,
    handleDeleteQuiz,
    handleRetryQuiz,
    handleContinueQuiz,
    isContinuingId,
  } = useProjectQuizzes();

  if (!project) return null;

  return (
    <div className={globalStyles.transcriptsTabContent}>
      <div className={globalStyles.transcriptsSidebarCard}>
        {/* Unified Top Header Bar */}
        <div className={styles.quizzesUnifiedHeader}>
          <div className={styles.headerTitleSection}>
            <div className={styles.headerIconBadge}>
              <ListChecks size={18} />
            </div>
            <div className={styles.headerMeta}>
              <div className={styles.headerHeadingRow}>
                <h3 className={styles.headerHeading}>MCQ Practice Quizzes</h3>
               
              </div>
              <span className={styles.headerSubtext}>
                Formative assessments and AI-grounded quizzes for {project.name}
              </span>
            </div>
          </div>

          <div className={styles.headerControls}>
            <button
              type="button"
              className={styles.profilerHeaderBtn}
              onClick={() => setIsProfilerModalOpen(true)}
              aria-label="View performance analytics"
              title="Performance Analytics"
            >
              <BarChart3 size={16} />
              <span className={styles.btnLabelDesktop}>Performance Profiler</span>
            </button>
          </div>
        </div>

        {/* Content Body Area */}
        <div className={globalStyles.transcriptsSidebarCardBody}>
          {isLoading && quizzes.length === 0 ? (
            <div className={styles.loadingContainer}>
              <Loader2 size={32} className={styles.spinningLoader} />
              <p>Loading your quizzes...</p>
            </div>
          ) : quizzes.length === 0 ? (
            <div className={styles.emptyContainer}>
              <div className={styles.emptyIconBadge}>
                <ListChecks size={24} strokeWidth={1.75} />
              </div>
              <h3 className={styles.emptyTitle}>No MCQ Quizzes Created Yet</h3>
              <p className={styles.emptyDescription}>
                Generate interactive multiple-choice practice assessments grounded in your tutoring sessions and study materials.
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
              {/* Grid of Quizzes */}
              <div className={styles.quizzesGrid}>
                {quizzes.map((quiz) => (
                  <QuizCard
                    key={quiz.id}
                    quiz={quiz}
                    onTakeQuiz={openTakeModal}
                    onViewDetails={openDetailsModal}
                    onExportPdf={handleExportPdf}
                    onDeleteQuiz={handleDeleteQuiz}
                    onRetryQuiz={handleRetryQuiz}
                    onContinueQuiz={handleContinueQuiz}
                    isDeleting={isDeletingId === quiz.id}
                    isRetrying={isRetryingId === quiz.id}
                    isContinuing={isContinuingId === quiz.id}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Full Quiz Details Modal */}
      <QuizDetailsModal
        quiz={selectedQuizForDetails}
        projectId={project.id}
        projectName={project.name}
        isOpen={isDetailsModalOpen}
        onClose={closeDetailsModal}
        onTakeQuiz={openTakeModal}
        onRetryQuiz={handleRetryQuiz}
        onContinueQuiz={handleContinueQuiz}
        isRetrying={selectedQuizForDetails ? isRetryingId === selectedQuizForDetails.id : false}
        isContinuing={selectedQuizForDetails ? isContinuingId === selectedQuizForDetails.id : false}
      />

      {/* Student Performance Profiler Analytics Modal */}
      <QuizPerformanceProfilerModal
        isOpen={isProfilerModalOpen}
        onClose={() => setIsProfilerModalOpen(false)}
        quizzes={quizzes}
        onTakeQuiz={openTakeModal}
        onViewDetails={openDetailsModal}
      />

      {/* Hardcore Quiz Launcher & Info Modal (Triggered from Topbar Hard Core Quiz button) */}
      <HardcoreQuizLauncherModal
        isOpen={isHardcoreModalOpen}
        onClose={closeHardcoreModal}
        projectId={project.id}
        quizzes={quizzes}
        sessions={sessions}
        onLaunch={handleLaunchHardcore}
        onCreateQuiz={openCreateModal}
      />
    </div>
  );
};
