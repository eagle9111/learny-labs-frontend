'use client';

import React, { useState } from 'react';
import { ListChecks, Sparkles, Plus, Flame } from 'lucide-react';
import { useProjectDetailsStore } from '../../store/projectDetailsStore';
import { CreateQuizModal } from '../../components/CreateQuizModal/CreateQuizModal';
import globalStyles from '../ProjectViews.module.css';
import styles from './ProjectQuizzesView.module.css';

export const ProjectQuizzesView: React.FC = () => {
  const project = useProjectDetailsStore((s) => s.project);
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);

  if (!project) return null;

  return (
    <div className={globalStyles.transcriptsTabContent}>
      <div className={globalStyles.transcriptsSidebarCard}>
        {/* Unified Top Header Bar */}
        <div className={globalStyles.mediaUnifiedHeader}>
          <div className={globalStyles.mediaHeaderTitleSection}>
            <div className={globalStyles.mediaHeaderIconBadge}>
              <ListChecks size={18} />
            </div>
            <div className={globalStyles.mediaHeaderMeta}>
              <h3 className={globalStyles.mediaHeaderHeading}>MCQ Quizzes</h3>
              <span className={globalStyles.mediaHeaderSubtext}>
                Practice quizzes and formative assessments for {project.name}
              </span>
            </div>
          </div>
        </div>

        {/* Content Body Area */}
        <div className={globalStyles.transcriptsSidebarCardBody}>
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
                className={styles.emptyActionBtnSecondary}
                title="Hard Core Quiz"
              >
                <Flame size={15} />
                <span>Hard Core Quiz</span>
              </button>
              <button
                type="button"
                className={styles.emptyActionBtnPrimary}
                onClick={() => setIsQuizModalOpen(true)}
              >
                <Plus size={15} />
                <span>Create New MCQ Quiz</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Create Quiz Modal */}
      {isQuizModalOpen && (
        <CreateQuizModal
          isOpen={isQuizModalOpen}
          onClose={() => setIsQuizModalOpen(false)}
        />
      )}
    </div>
  );
};
