'use client';

import React, { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Loader2, LayoutDashboard, MessageSquare, Settings2, Pencil, Check, X, Files, Plus } from 'lucide-react';
import { SideNav, SideNavItem } from '@/core/shared/components/SideNav/SideNav';
import { useProjectDetailsContext } from '../../context/ProjectDetailsContext';
import { Navbar } from '@/core/shared/components/Navbar/Navbar';
import { InfoTooltip } from '@/core/shared/components/InfoTooltip/InfoTooltip';
import { SessionFileDropzone } from '@/features/session_setup/components/SessionFileDropzone/SessionFileDropzone';
import styles from '../ProjectViews.module.css';

export const ProjectDetailsLayoutView = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { project, state, actions } = useProjectDetailsContext();
  const id = project.id;
  const isTranscriptsPage = pathname.endsWith('/transcripts');
  const [isSideNavOpen, setIsSideNavOpen] = useState(false);

  const topItems: SideNavItem[] = [
    {
      id: 'dashboard',
      path: `/sessions/${id}/options`,
      label: 'Dashboard',
      icon: <LayoutDashboard size={20} />
    },
    {
      id: 'transcripts',
      path: `/sessions/${id}/options/transcripts`,
      label: 'Transcript Logs',
      icon: <MessageSquare size={20} />
    }
  ];

  const bottomItems: SideNavItem[] = [
    {
      id: 'settings',
      path: `/sessions/${id}/options/settings`,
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
            {state.isEditingTitle ? (
              <>
                <input 
                  type="text" 
                  value={state.editedTitle} 
                  onChange={(e) => actions.setEditedTitle(e.target.value)} 
                  className={styles.titleInput}
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') actions.saveSessionTitle();
                    if (e.key === 'Escape') actions.cancelTitleEdit();
                  }}
                />
                <button className={styles.saveBtn} onClick={actions.saveSessionTitle} disabled={state.isSaving}>
                  <Check size={20} />
                </button>
                <button className={styles.cancelBtn} onClick={actions.cancelTitleEdit} disabled={state.isSaving}>
                  <X size={20} />
                </button>
              </>
            ) : (
              <>
                <InfoTooltip content={project.name} className={styles.titleTooltip}>
                  <h1 className={styles.title}>{project.name}</h1>
                </InfoTooltip>
                <button className={styles.editIconBtn} onClick={() => actions.setIsEditingTitle(true)}>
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
              onClick={actions.openDocsSidebar}
              title="Toggle Study Materials"
            >
              <Files size={20} /> 
              <span className={styles.toggleSidebarText}>Files</span>
            </button>
            <button 
              className={styles.startLearningBtn} 
              onClick={() => {
                actions.setNewSessionName(`Session ${(project.sessions?.length || 0) + 1}`);
                actions.setNewSessionTime(15);
                actions.setIsNewSessionModalOpen(true);
              }}
              disabled={(project.sessions?.length || 0) >= 10}
              title={(project.sessions?.length || 0) >= 10 ? "Project session limit reached (max 10 sessions)" : "Start a new tutoring chat session"}
            >
              <Plus size={16} /> <span className={styles.startLearningText}>New Session</span>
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
          <div className={isTranscriptsPage ? styles.transcriptsScrollArea : styles.scrollArea}>
            <div className={isTranscriptsPage ? styles.transcriptsContentWrapper : styles.contentWrapper}>
              {children}
            </div>
          </div>
        </div>
      </div>

      {/* Docs Sidebar Drawer */}
      {state.isDocsSidebarOpen && (
        <>
          <div className={styles.sidebarOverlay} onClick={() => actions.setIsDocsSidebarOpen(false)} />
          <div className={`${styles.docsSidebar} ${state.isDocsSidebarOpen ? styles.docsSidebarOpen : styles.docsSidebarClosed}`}>
            <div className={styles.docsSidebarHeader}>
              <h3>Study Materials</h3>
              <button className={styles.closeSidebarBtn} onClick={() => actions.setIsDocsSidebarOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <div className={styles.docsSidebarContent}>
              <SessionFileDropzone 
                documents={state.documents}
                addDocument={actions.addDocument}
                removeDocument={actions.removeDocument}
                projectId={project.id}
              />
            </div>
          </div>
        </>
      )}

      {/* New Session Modal */}
      {state.isNewSessionModalOpen && (
        <div className={styles.modalOverlay} onClick={() => actions.setIsNewSessionModalOpen(false)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>New Session</h2>
              <button
                className={styles.modalCloseBtn}
                onClick={() => actions.setIsNewSessionModalOpen(false)}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={(e) => actions.handleCreateSession(e, (url) => router.push(url))}>
              <div className={styles.modalBody}>
                <div className={styles.modalFormGroup}>
                  <label className={styles.modalLabel}>
                    Session Name <span className={styles.requiredStar}>*</span>
                  </label>
                  <input
                    type="text"
                    value={state.newSessionName}
                    onChange={(e) => actions.setNewSessionName(e.target.value)}
                    placeholder="e.g. Session 1"
                    className={styles.modalInput}
                    required
                    autoFocus
                  />
                </div>
                <div className={styles.modalFormGroupGap8}>
                  <label className={styles.modalLabel} style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Duration</span>
                    <span style={{ color: 'var(--color-brand-primary, #111827)', fontWeight: 600 }}>{state.newSessionTime} min</span>
                  </label>
                  <input
                    type="range"
                    min={15}
                    max={60}
                    step={1}
                    value={state.newSessionTime}
                    className={styles.rangeInput}
                    style={{ background: `linear-gradient(to right, var(--color-brand-primary, #111827) ${((state.newSessionTime - 15) / (60 - 15)) * 100}%, var(--color-border-subtle, #e5e7eb) ${((state.newSessionTime - 15) / (60 - 15)) * 100}%)` }}
                    onChange={(e) => actions.setNewSessionTime(Number(e.target.value))}
                  />
                </div>
                <div className={styles.modalFormGroupGap8}>
                  <label className={styles.modalLabel}>
                    Learning Goal <span className={styles.optionalText}>(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={state.newSessionGoal}
                    onChange={(e) => actions.setNewSessionGoal(e.target.value)}
                    className={styles.modalInput}
                    placeholder="What do you want to learn today?"
                  />
                </div>
              </div>
              <div className={styles.modalFooter}>
                <button
                  type="button"
                  className={`${styles.modalButton} ${styles.modalButtonSecondary}`}
                  onClick={() => actions.setIsNewSessionModalOpen(false)}
                  disabled={state.isCreatingSession}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`${styles.modalButton} ${styles.modalButtonPrimary}`}
                  disabled={state.isCreatingSession || !state.newSessionName.trim()}
                >
                  <span className={styles.modalBtnIcon}>
                    {state.isCreatingSession ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
                    {state.isCreatingSession ? 'Creating...' : 'Create Session'}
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
