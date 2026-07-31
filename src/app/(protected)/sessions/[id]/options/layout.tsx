'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter, usePathname } from 'next/navigation';
import { projectDetailsApiService } from '@/features/project_details/services/project_details_api.service';
import { Project } from '@/core/interfaces/session.interface';
import { Loader2, LayoutDashboard, MessageSquare, Settings2, Pencil, Check, X, Files, Plus, FileText, Trash2 } from 'lucide-react';
import { SideNav, SideNavItem } from '@/core/shared/components/SideNav/SideNav';
import { ProjectDetailsProvider, useProjectDetailsContext } from '@/features/project_details/context/ProjectDetailsContext';
import { Navbar } from '@/core/shared/components/Navbar/Navbar';
import { InfoTooltip } from '@/core/shared/components/InfoTooltip/InfoTooltip';
import { SessionFileDropzone } from '@/features/session_setup/components/SessionFileDropzone/SessionFileDropzone';
import styles from '@/features/project_details/views/ProjectViews.module.css';

// We extract the internal layout to its own component so it can use the Context hooks.
const ProjectDetailsLayoutInner = ({ children }: { children: React.ReactNode }) => {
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
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', borderRadius: '50%', display: 'flex', color: 'var(--color-text-secondary)' }}
                onClick={() => actions.setIsNewSessionModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={(e) => actions.handleCreateSession(e, (url) => router.push(url))}>
              <div className={styles.modalBody}>
                <div className={styles.modalFormGroup}>
                  <label style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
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
                  <label style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                    Duration (minutes)
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={120}
                    value={state.newSessionTime}
                    className={styles.modalInput}
                    onChange={(e) => actions.setNewSessionTime(Number(e.target.value))}
                  />
                </div>
                <div className={styles.modalFormGroupGap8}>
                  <label style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                    Learning Goal <span style={{ fontWeight: 400, color: 'var(--color-text-secondary)' }}>(optional)</span>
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

export default function SessionOptionsLayout({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    projectDetailsApiService.fetchProject(id)
      .then((projectData) => {
        setProject(projectData);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        router.push('/');
      });
  }, [id, router]);

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', justifyContent: 'center', alignItems: 'center', background: 'var(--color-surface-base)' }}>
        <Loader2 className="animate-spin" size={32} color="var(--color-brand-primary)" />
      </div>
    );
  }

  if (!project) return null;

  return (
    <ProjectDetailsProvider project={project} setProject={setProject}>
      <ProjectDetailsLayoutInner>
        {children}
      </ProjectDetailsLayoutInner>
    </ProjectDetailsProvider>
  );
}
