'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import {
  Plus,
  Files,
  X,
  Lock,
  Flame,
  Loader2,
  SlidersHorizontal,
  Check,
  BarChart3,
} from 'lucide-react';
import { useProjectDetailsStore } from '@/features/project_details/store/projectDetailsStore';
import { SessionFileDropzone } from '@/features/session_setup/components/SessionFileDropzone/SessionFileDropzone';
import { CreateSessionModal } from '@/features/project_details/components/CreateSessionModal/CreateSessionModal';
import { CreateQuizModal } from '@/features/project_details/components/CreateQuizModal/CreateQuizModal';
import { Navbar } from '@/core/shared/components/Navbar/Navbar';
import { useTokenBudget } from '@/core/hooks/useTokenBudget';
import styles from '../ProjectViews.module.css';

export interface ProjectDetailsLayoutProps {
  children: React.ReactNode;
}

export const ProjectDetailsLayoutView: React.FC<ProjectDetailsLayoutProps> = ({ children }) => {
  const pathname = usePathname();
  const { isLocked } = useTokenBudget();

  const project = useProjectDetailsStore((s) => s.project);
  const isDocsSidebarOpen = useProjectDetailsStore((s) => s.isDocsSidebarOpen);
  const documents = useProjectDetailsStore((s) => s.documents);
  const fetchDocuments = useProjectDetailsStore((s) => s.fetchDocuments);

  const setIsDocsSidebarOpen = useProjectDetailsStore((s) => s.setIsDocsSidebarOpen);
  const addDocument = useProjectDetailsStore((s) => s.addDocument);
  const removeDocument = useProjectDetailsStore((s) => s.removeDocument);

  const [isDocsLoading, setIsDocsLoading] = React.useState(false);

  const isNewSessionModalOpen = useProjectDetailsStore((s) => s.isNewSessionModalOpen);
  const setIsNewSessionModalOpen = useProjectDetailsStore((s) => s.setIsNewSessionModalOpen);
  const newSessionName = useProjectDetailsStore((s) => s.newSessionName);
  const setNewSessionName = useProjectDetailsStore((s) => s.setNewSessionName);
  const newSessionTime = useProjectDetailsStore((s) => s.newSessionTime);
  const setNewSessionTime = useProjectDetailsStore((s) => s.setNewSessionTime);

  const isQuizModalOpen = useProjectDetailsStore((s) => s.isQuizModalOpen);
  const setIsQuizModalOpen = useProjectDetailsStore((s) => s.setIsQuizModalOpen);
  const isHardcoreModalOpen = useProjectDetailsStore((s) => s.isHardcoreModalOpen);
  const setIsHardcoreModalOpen = useProjectDetailsStore((s) => s.setIsHardcoreModalOpen);
  const isAnyQuizGenerating = useProjectDetailsStore((s) => s.isAnyQuizGenerating);
  const triggerQuizRefresh = useProjectDetailsStore((s) => s.triggerQuizRefresh);
  const setIsProfilerModalOpen = useProjectDetailsStore((s) => s.setIsProfilerModalOpen);

  const handleToggleDocs = async () => {
    const nextOpen = !isDocsSidebarOpen;
    setIsDocsSidebarOpen(nextOpen);
    if (nextOpen && project?.id) {
      setIsDocsLoading(true);
      try {
        await fetchDocuments(project.id);
      } finally {
        setIsDocsLoading(false);
      }
    }
  };

  const isQuizzesPage = pathname.includes('/quizzes');

  const getTabTitle = (path: string): string => {
    if (path.includes('/reports')) return 'Reports';
    if (path.includes('/images')) return 'Images';
    if (path.includes('/diagrams')) return 'Diagrams';
    if (path.includes('/simulations')) return 'Simulations';
    if (path.includes('/quizzes')) return 'MCQ Quizzes';
    if (path.includes('/transcripts')) return 'Transcript Logs';
    if (path.includes('/settings')) return 'Project Config';
    return '';
  };

  const activeTabTitle = getTabTitle(pathname);

  return (
    <div className={styles.container}>
      <Navbar
        hideMenuOnDesktop={true}
        title={
          activeTabTitle ? (
            <div className={styles.topbarBreadcrumb}>
              <span className={styles.topbarBreadcrumbDivider}>/</span>
              <span className={styles.topbarBreadcrumbTitle}>{activeTabTitle}</span>
            </div>
          ) : null
        }
        actions={
          project ? (
            <div className={styles.topbarActionsContainer}>
              {/* Study Materials & Files drawer button - accessible across all views and on mobile */}
              <button
                type="button"
                className={styles.toggleSidebarBtn}
                onClick={handleToggleDocs}
                title="Study Materials & Files"
                aria-label="Study Materials & Files"
              >
                <Files size={15} />
                <span className={styles.toggleSidebarText}>Files</span>
              </button>

              {isQuizzesPage ? (
                <>
                  <button
                    type="button"
                    className={`${styles.toggleSidebarBtn} ${styles.desktopOnlyBtn}`}
                    onClick={() => setIsProfilerModalOpen(true)}
                    title="Student Performance Profiler"
                  >
                    <BarChart3 size={15} />
                    <span className={styles.toggleSidebarText}>Performance Profiler</span>
                  </button>
                  <button
                    type="button"
                    className={`${styles.toggleSidebarBtn} ${styles.desktopOnlyBtn}`}
                    onClick={() => setIsHardcoreModalOpen(true)}
                    title="Hard Core Quiz"
                  >
                    <Flame size={15} />
                    <span className={styles.toggleSidebarText}>Hard Core Quiz</span>
                  </button>
                  <button
                    type="button"
                    className={styles.startLearningBtn}
                    onClick={() => setIsQuizModalOpen(true)}
                    disabled={isAnyQuizGenerating}
                    title={isAnyQuizGenerating ? "A quiz is currently generating" : "Create New MCQ Quiz"}
                    aria-label="Create New MCQ Quiz"
                  >
                    <Plus size={15} />
                    <span className={styles.startLearningText}>New MCQ Quiz</span>
                  </button>
                </>
              ) : (
                <button
                  className={styles.startLearningBtn}
                  onClick={() => {
                    if (isLocked || (project.sessions?.length || 0) >= 10) return;
                    setNewSessionName(`Session ${(project.sessions?.length || 0) + 1}`);
                    setNewSessionTime(15);
                    setIsNewSessionModalOpen(true);
                  }}
                  disabled={isLocked || (project.sessions?.length || 0) >= 10}
                  title={
                    isLocked
                      ? 'Daily token limit reached'
                      : (project.sessions?.length || 0) >= 10
                      ? 'Project session limit reached (max 10 sessions)'
                      : 'Start a new tutoring chat session'
                  }
                  aria-label="New Session"
                >
                  {isLocked ? <Lock size={15} /> : <Plus size={15} />}
                  <span className={styles.startLearningText}>New Session</span>
                </button>
              )}
            </div>
          ) : undefined
        }
      />

      {/* Main Content Area */}
      <div className={styles.projectMainArea}>
        <div className={styles.transcriptsScrollArea}>
          <div className={styles.transcriptsContentWrapper}>
            {children}
          </div>
        </div>
      </div>

      {/* Docs Sidebar Drawer */}
      {project && isDocsSidebarOpen && (
        <>
          <div className={styles.sidebarOverlay} onClick={() => setIsDocsSidebarOpen(false)} />
          <div className={`${styles.docsSidebar} ${isDocsSidebarOpen ? styles.docsSidebarOpen : styles.docsSidebarClosed}`}>
            <div className={styles.docsSidebarHeader}>
              <h3>Study Materials</h3>
              <button className={styles.closeSidebarBtn} onClick={() => setIsDocsSidebarOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <div className={styles.docsSidebarContent}>
              {isDocsLoading ? (
                <div className={styles.docsLoadingContainer}>
                  <Loader2 size={24} className={styles.spinnerIcon} />
                  <span>Loading study materials...</span>
                </div>
              ) : (
                <SessionFileDropzone
                  documents={documents}
                  addDocument={async (doc) => {
                    addDocument(doc);
                    if (project?.id) {
                      await fetchDocuments(project.id);
                    }
                  }}
                  removeDocument={(index: number) => {
                    const doc = documents[index];
                    if (doc && doc.id) {
                      removeDocument(doc.id);
                    }
                  }}
                  projectId={project.id}
                />
              )}
            </div>
          </div>
        </>
      )}

      {/* New Session Modal */}
      {project && isNewSessionModalOpen && (
        <CreateSessionModal
          isOpen={isNewSessionModalOpen}
          onClose={() => setIsNewSessionModalOpen(false)}
          sessionName={newSessionName}
          setSessionName={setNewSessionName}
          sessionTime={newSessionTime}
          setSessionTime={setNewSessionTime}
          projectId={project.id}
          existingSessionsCount={project.sessions?.length || 0}
        />
      )}

      {/* Create Quiz Modal */}
      {project && isQuizModalOpen && (
        <CreateQuizModal
          isOpen={isQuizModalOpen}
          onClose={() => setIsQuizModalOpen(false)}
          onSuccess={() => {
            setIsQuizModalOpen(false);
            triggerQuizRefresh();
          }}
        />
      )}
    </div>
  );
};
