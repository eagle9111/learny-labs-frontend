'use client';

import React, { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Loader2, LayoutDashboard, MessageSquare, Settings2, Pencil, Check, X, Files, Plus, Image, Workflow, PieChart, Lock, Atom } from 'lucide-react';
import { SideNav, SideNavItem } from '@/core/shared/components/SideNav/SideNav';
import { useProjectDetailsStore } from '../../store/projectDetailsStore';
import { Navbar } from '@/core/shared/components/Navbar/Navbar';
import { InfoTooltip } from '@/core/shared/components/InfoTooltip/InfoTooltip';
import { SessionFileDropzone } from '@/features/session_setup/components/SessionFileDropzone/SessionFileDropzone';
import { getProjectSlug } from '@/core/utils/slug';
import { useTokenBudget } from '@/core/hooks/useTokenBudget';
import styles from '../ProjectViews.module.css';

export const ProjectDetailsLayoutView = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { isLocked, resetCountdownFormatted } = useTokenBudget();
  const project = useProjectDetailsStore((state) => state.project);

  const isEditingTitle = useProjectDetailsStore(s => s.isEditingTitle);
  const editedTitle = useProjectDetailsStore(s => s.editedTitle);
  const isSaving = useProjectDetailsStore(s => s.isSaving);
  const isDocsSidebarOpen = useProjectDetailsStore(s => s.isDocsSidebarOpen);
  const documents = useProjectDetailsStore(s => s.documents);
  const isNewSessionModalOpen = useProjectDetailsStore(s => s.isNewSessionModalOpen);
  const newSessionName = useProjectDetailsStore(s => s.newSessionName);
  const newSessionTime = useProjectDetailsStore(s => s.newSessionTime);
  const newSessionGoal = useProjectDetailsStore(s => s.newSessionGoal);
  const isCreatingSession = useProjectDetailsStore(s => s.isCreatingSession);

  const setEditedTitle = useProjectDetailsStore(s => s.setEditedTitle);
  const saveTitle = useProjectDetailsStore(s => s.saveTitle);
  const cancelTitleEdit = useProjectDetailsStore(s => s.cancelTitleEdit);
  const setIsEditingTitle = useProjectDetailsStore(s => s.setIsEditingTitle);
  const setIsDocsSidebarOpen = useProjectDetailsStore(s => s.setIsDocsSidebarOpen);
  const addDocument = useProjectDetailsStore(s => s.addDocument);
  const removeDocument = useProjectDetailsStore(s => s.removeDocument);
  const setNewSessionName = useProjectDetailsStore(s => s.setNewSessionName);
  const setNewSessionTime = useProjectDetailsStore(s => s.setNewSessionTime);
  const setIsNewSessionModalOpen = useProjectDetailsStore(s => s.setIsNewSessionModalOpen);
  const createSession = useProjectDetailsStore(s => s.createSession);
  const setNewSessionGoal = useProjectDetailsStore(s => s.setNewSessionGoal);
  const fetchDocuments = useProjectDetailsStore(s => s.fetchDocuments);

  const handleToggleDocs = async () => {
    if (!isDocsSidebarOpen) {
      const success = await fetchDocuments();
      if (success) {
        setIsDocsSidebarOpen(true);
      }
    } else {
      setIsDocsSidebarOpen(false);
    }
  };

  if (!project) return null;
  const slug = getProjectSlug(project);
  const isMediaPage = pathname.includes('/transcripts') || pathname.includes('/media/');
  const [isSideNavOpen, setIsSideNavOpen] = useState(false);

  const topItems: SideNavItem[] = [
    {
      id: 'dashboard',
      path: `/sessions/${slug}`,
      label: 'Dashboard',
      icon: <LayoutDashboard size={20} />
    },
    {
      id: 'transcripts',
      path: `/sessions/${slug}/transcripts`,
      label: 'Transcript Logs',
      icon: <MessageSquare size={20} />
    },
    {
      id: 'media',
      path: `/sessions/${slug}/media/images`,
      label: 'Media',
      icon: <Image size={20} />,
      children: [
        {
          id: 'media-images',
          path: `/sessions/${slug}/media/images`,
          label: 'Images',
          icon: <Image size={16} />
        },
        {
          id: 'media-diagrams',
          path: `/sessions/${slug}/media/diagrams`,
          label: 'Diagrams',
          icon: <Workflow size={16} />
        },
        {
          id: 'media-simulations',
          path: `/sessions/${slug}/media/simulations`,
          label: 'Simulations',
          icon: <Atom size={16} />
        }
      ]
    },
    {
      id: 'reports',
      path: `/sessions/${slug}/reports`,
      label: 'Reports',
      icon: <PieChart size={20} />
    }
  ];

  const bottomItems: SideNavItem[] = [
    {
      id: 'settings',
      path: `/sessions/${slug}/settings`,
      label: 'Settings',
      icon: <Settings2 size={20} />
    }
  ];

  return (
    <div className={styles.container}>
      <Navbar
        onBack={() => router.push('/')}
        onMenuToggle={() => setIsSideNavOpen(!isSideNavOpen)}
        hideMenuOnDesktop={true}
        title={
          <div className={styles.titleSection}>
            {isEditingTitle ? (
              <>
                <input
                  type="text"
                  value={editedTitle}
                  onChange={(e) => setEditedTitle(e.target.value)}
                  className={styles.titleInput}
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveTitle();
                    if (e.key === 'Escape') cancelTitleEdit();
                  }}
                />
                <button className={styles.saveBtn} onClick={saveTitle} disabled={isSaving}>
                  <Check size={20} />
                </button>
                <button className={styles.cancelBtn} onClick={cancelTitleEdit} disabled={isSaving}>
                  <X size={20} />
                </button>
              </>
            ) : (
              <>
                <InfoTooltip content={project.name} className={styles.titleTooltip}>
                  <h1 className={styles.title}>{project.name}</h1>
                </InfoTooltip>
                <button className={styles.editIconBtn} onClick={() => setIsEditingTitle(true)}>
                  <Pencil size={18} />
                </button>
              </>
            )}
          </div>
        }
        actions={
          <div className={styles.topbarActionsContainer}>
            <button
              className={styles.toggleSidebarBtn}
              onClick={handleToggleDocs}
              title="Toggle Study Materials"
            >
              <Files size={20} />
              <span className={styles.toggleSidebarText}>Files</span>
            </button>
            <button
              className={styles.startLearningBtn}
              onClick={() => {
                if (isLocked || (project.sessions?.length || 0) >= 10) return;
                setNewSessionName(`Session ${(project.sessions?.length || 0) + 1}`);
                setNewSessionTime(15);
                setIsNewSessionModalOpen(true);
              }}
              disabled={(project.sessions?.length || 0) >= 10 || isLocked}
              title={
                isLocked
                  ? 'Daily token credit limit reached.'
                  : (project.sessions?.length || 0) >= 10
                  ? 'Project session limit reached (max 10 sessions)'
                  : 'Start a new tutoring chat session'
              }
            >
              {isLocked ? <Lock size={16} /> : <Plus size={16} />}{' '}
              <span className={styles.startLearningText}>New Session</span>
            </button>
          </div>
        }
      />

      <div className={styles.appLayout}>
        {/* Global SideNav Component */}
        <SideNav
          topItems={topItems}
          bottomItems={bottomItems}
          isOpen={isSideNavOpen}
          onClose={() => setIsSideNavOpen(false)}
        />

        {/* Main Content Area */}
        <div className={styles.projectMainArea}>
          <div className={isMediaPage ? styles.transcriptsScrollArea : styles.scrollArea}>
            <div className={isMediaPage ? styles.transcriptsContentWrapper : styles.contentWrapper}>
              {children}
            </div>
          </div>
        </div>
      </div>

      {/* Docs Sidebar Drawer */}
      {isDocsSidebarOpen && (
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
              <SessionFileDropzone
                documents={documents}
                addDocument={addDocument}
                removeDocument={(index: number) => {
                  const doc = documents[index];
                  if (doc && doc.id) {
                    removeDocument(doc.id);
                  }
                }}
                projectId={project.id}
              />
            </div>
          </div>
        </>
      )}

      {/* New Session Modal */}
      {isNewSessionModalOpen && (
        <div className={styles.modalOverlay} onClick={() => setIsNewSessionModalOpen(false)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>New Session</h2>
              <button
                className={styles.modalCloseBtn}
                onClick={() => setIsNewSessionModalOpen(false)}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); createSession(); }}>
              <div className={styles.modalBody}>
                <div className={styles.modalFormGroup}>
                  <label className={styles.modalLabel}>
                    Session Name <span className={styles.requiredStar}>*</span>
                  </label>
                  <input
                    type="text"
                    value={newSessionName}
                    onChange={(e) => setNewSessionName(e.target.value)}
                    placeholder="e.g. Session 1"
                    className={styles.modalInput}
                    required
                    autoFocus
                  />
                </div>
                <div className={styles.modalFormGroupGap8}>
                  <label className={styles.modalLabel} style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Duration</span>
                    <span style={{ color: 'var(--color-brand-primary, #111827)', fontWeight: 600 }}>{newSessionTime} min</span>
                  </label>
                  <input
                    type="range"
                    min={15}
                    max={60}
                    step={1}
                    value={newSessionTime}
                    className={styles.rangeInput}
                    style={{ background: `linear-gradient(to right, var(--color-brand-primary, #111827) ${((newSessionTime - 15) / (60 - 15)) * 100}%, var(--color-border-subtle, #e5e7eb) ${((newSessionTime - 15) / (60 - 15)) * 100}%)` }}
                    onChange={(e) => setNewSessionTime(Number(e.target.value))}
                  />
                </div>
                <div className={styles.modalFormGroupGap8}>
                  <label className={styles.modalLabel}>
                    Learning Goal <span className={styles.requiredStar}>*</span>
                  </label>
                  <input
                    type="text"
                    value={newSessionGoal}
                    onChange={(e) => setNewSessionGoal(e.target.value)}
                    className={styles.modalInput}
                    placeholder="What do you want to learn today?"
                    required
                  />
                </div>
              </div>
              <div className={styles.modalFooter}>
                <button
                  type="button"
                  className={`${styles.modalButton} ${styles.modalButtonSecondary}`}
                  onClick={() => setIsNewSessionModalOpen(false)}
                  disabled={isCreatingSession}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`${styles.modalButton} ${styles.modalButtonPrimary}`}
                  disabled={isCreatingSession || !newSessionName.trim() || !newSessionGoal.trim() || isLocked}
                  title={isLocked ? 'Daily token credit limit reached.' : 'Create Session'}
                >
                  <span className={styles.modalBtnIcon}>
                    {isCreatingSession ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : isLocked ? (
                      <Lock size={16} />
                    ) : (
                      <Plus size={16} />
                    )}
                    {isCreatingSession ? 'Creating...' : 'Create Session'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
