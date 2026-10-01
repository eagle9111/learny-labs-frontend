'use client';

import React from 'react';
import { ListChecks, Plus, Flame, BarChart3 } from 'lucide-react';
import { useProjectQuizzes } from '../../hooks/useProjectQuizzes';
import { QuizCard } from '../../components/QuizCard/QuizCard';
import { QuizDetailsModal } from '../../components/QuizDetailsModal/QuizDetailsModal';
import { QuizPerformanceProfilerModal } from '../../components/QuizPerformanceProfilerModal/QuizPerformanceProfilerModal';
import { HardcoreQuizLauncherModal } from '../../components/HardcoreQuizLauncherModal/HardcoreQuizLauncherModal';
import { useProjectDetailsStore } from '../../store/projectDetailsStore';
import { ProjectQuizzesSkeleton } from '../../components/skeletons/ProjectQuizzesSkeleton/ProjectQuizzesSkeleton';
import globalStyles from '../ProjectViews.module.css';
import styles from './ProjectQuizzesView.module.css';

export const ProjectQuizzesView: React.FC = () => {
  const isProfilerModalOpen = useProjectDetailsStore((s) => s.isProfilerModalOpen);
  const setIsProfilerModalOpen = useProjectDetailsStore((s) => s.setIsProfilerModalOpen);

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
    openHardcoreModal,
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
    isSolvingId,
  } = useProjectQuizzes();

  if (!project || (isLoading && quizzes.length === 0)) {
    return <ProjectQuizzesSkeleton />;
  }

  return (
    <div className={globalStyles.transcriptsTabContent}>
      <div className={globalStyles.transcriptsSidebarCard}>
        {/* Mobile Toolbar (Hard Core & Performance Profiler visible on mobile) */}
        {quizzes.length > 0 && (
          <div className={styles.mobileActionsToolbar}>
            <button
              type="button"
              className={styles.mobileProfilerBtn}
              onClick={() => setIsProfilerModalOpen(true)}
              title="Student Performance Profiler"
            >
              <BarChart3 size={15} />
              <span>Performance Profiler</span>
            </button>
            <button
              type="button"
              className={styles.mobileHardcoreBtn}
              onClick={openHardcoreModal}
              title="Hard Core Quiz Challenge"
            >
              <Flame size={15} />
              <span>Hard Core Quiz</span>
            </button>
          </div>
        )}

        {/* Content Body Area */}
        <div className={globalStyles.transcriptsSidebarCardBody}>
          {quizzes.length === 0 ? (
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
                    isSolving={isSolvingId === quiz.id}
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

      {/* Hardcore Quiz Launcher & Info Modal */}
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
