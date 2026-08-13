'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  MessageSquare,
  Image,
  Workflow,
  Atom,
  PieChart,
  Settings2,
  Check,
  Pencil,
  Plus,
  Files,
  X,
  Lock,
  FileText,
} from 'lucide-react';
import { useProjectDetailsStore } from '@/features/project_details/store/projectDetailsStore';
import { getProjectSlug } from '@/core/utils/slug';
import { SessionFileDropzone } from '@/features/session_setup/components/SessionFileDropzone/SessionFileDropzone';
import { CreateSessionModal } from '@/features/project_details/components/CreateSessionModal/CreateSessionModal';
import { InfoTooltip } from '@/core/shared/components/InfoTooltip/InfoTooltip';
import { Navbar } from '@/core/shared/components/Navbar/Navbar';
import { useTokenBudget } from '@/core/hooks/useTokenBudget';
import styles from '../ProjectViews.module.css';

export interface ProjectDetailsLayoutProps {
  children: React.ReactNode;
}

export const ProjectDetailsLayoutView: React.FC<ProjectDetailsLayoutProps> = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { isLocked } = useTokenBudget();

  const project = useProjectDetailsStore((s) => s.project);
  const isEditingTitle = useProjectDetailsStore((s) => s.isEditingTitle);
  const editedTitle = useProjectDetailsStore((s) => s.editedTitle);
  const isSaving = useProjectDetailsStore((s) => s.isSaving);
  const isDocsSidebarOpen = useProjectDetailsStore((s) => s.isDocsSidebarOpen);
  const documents = useProjectDetailsStore((s) => s.documents);

  const setIsEditingTitle = useProjectDetailsStore((s) => s.setIsEditingTitle);
  const setEditedTitle = useProjectDetailsStore((s) => s.setEditedTitle);
  const saveTitle = useProjectDetailsStore((s) => s.saveTitle);
  const cancelTitleEdit = useProjectDetailsStore((s) => s.cancelTitleEdit);
  const setIsDocsSidebarOpen = useProjectDetailsStore((s) => s.setIsDocsSidebarOpen);
  const addDocument = useProjectDetailsStore((s) => s.addDocument);
  const removeDocument = useProjectDetailsStore((s) => s.removeDocument);

  const [isNewSessionModalOpen, setIsNewSessionModalOpen] = useState(false);
  const [newSessionName, setNewSessionName] = useState('');
  const [newSessionTime, setNewSessionTime] = useState(15);

  const handleToggleDocs = () => {
    setIsDocsSidebarOpen(!isDocsSidebarOpen);
  };

  if (!project) return null;
  const slug = getProjectSlug(project);
  const isMediaPage = pathname.includes('/transcripts') || pathname.includes('/media/');

  const projectNavTabs = [
    { path: `/sessions/${slug}`, label: 'Overview', icon: LayoutDashboard },
    { path: `/sessions/${slug}/transcripts`, label: 'Transcript Logs', icon: MessageSquare },
    { path: `/sessions/${slug}/media/images`, label: 'Images', icon: Image },
    { path: `/sessions/${slug}/media/diagrams`, label: 'Diagrams', icon: Workflow },
    { path: `/sessions/${slug}/media/simulations`, label: 'Simulations', icon: Atom },
    { path: `/sessions/${slug}/reports`, label: 'Reports', icon: PieChart },
    { path: `/sessions/${slug}/settings`, label: 'Settings', icon: Settings2 },
  ];

  return (
    <div className={styles.container}>
      <Navbar
        onBack={() => router.push('/')}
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
              disabled={isLocked || (project.sessions?.length || 0) >= 10}
              title={
                isLocked
                  ? 'Daily token limit reached'
                  : (project.sessions?.length || 0) >= 10
                  ? 'Project session limit reached (max 10 sessions)'
                  : 'Start a new tutoring chat session'
              }
            >
              {isLocked ? <Lock size={16} /> : <Plus size={16} />}
              <span className={styles.startLearningText}>New Session</span>
            </button>
          </div>
        }
      />

      {/* Horizontal Project Sub-Navigation Tab Bar */}
      <nav className={styles.projectNavTabBar}>
        {projectNavTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = pathname === tab.path;
          return (
            <Link
              key={tab.path}
              href={tab.path}
              className={`${styles.projectNavTabItem} ${
                isActive ? styles.activeProjectNavTabItem : ''
              }`}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Main Content Area */}
      <div className={styles.projectMainArea}>
        <div className={isMediaPage ? styles.transcriptsScrollArea : styles.scrollArea}>
          <div className={isMediaPage ? styles.transcriptsContentWrapper : styles.contentWrapper}>
            {children}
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
    </div>
  );
};
