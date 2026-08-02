'use client';

import React from 'react';
import { User, Globe, Brain, Layers, Plus, Search, MoreVertical, GraduationCap, BookOpen } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useProjectDetailsStore } from '../../store/projectDetailsStore';
import { useConfirmDialogStore } from '@/core/store/confirmDialogStore';
import { Session } from '@/core/interfaces/session.interface';
import { InfoTooltip } from '@/core/shared/components/InfoTooltip/InfoTooltip';
import styles from '../ProjectViews.module.css';

export const ProjectDashboardView = () => {
  const router = useRouter();
  const project = useProjectDetailsStore((state) => state.project);
  const setNewSessionName = useProjectDetailsStore((state) => state.setNewSessionName);
  const setNewSessionTime = useProjectDetailsStore((state) => state.setNewSessionTime);
  const setIsNewSessionModalOpen = useProjectDetailsStore((state) => state.setIsNewSessionModalOpen);
  const deleteSession = useProjectDetailsStore((state) => state.deleteSession);
  const renameSession = useProjectDetailsStore((state) => state.renameSession);
  const confirm = useConfirmDialogStore(s => s.confirm);

  const [menuOpenId, setMenuOpenId] = React.useState<string | null>(null);
  const [renameSessionId, setRenameSessionId] = React.useState<string | null>(null);
  const [renameSessionName, setRenameSessionName] = React.useState('');

  const menuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpenId(null);
      }
    };
    if (menuOpenId) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpenId]);

  const sortedSessions = React.useMemo(() => {
    if (!project?.sessions) return [];
    return [...project.sessions].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [project?.sessions]);

  if (!project) return null;

  return (
    <div className={styles.tabContent}>
      <div className={styles.pageContainer}>
        
        {/* Enterprise Project Overview Section */}
        <div className={styles.sidebarCard} style={{ marginBottom: '2rem' }}>
          <div className={styles.sidebarCardHeader}>
            <Search size={16} />
            <h3>Project Overview</h3>
          </div>
          
          <div className={styles.overviewGrid}>
            {/* Tutor Persona */}
            <div className={styles.overviewMetaCard}>
              <div className={styles.overviewMetaIcon}>
                <User size={20} />
              </div>
              <div className={styles.overviewMetaContent}>
                <div className={styles.overviewMetaLabelRow}>
                  <span>Tutor Persona</span>
                  <InfoTooltip content="The personality and teaching behavior of the AI tutor." />
                </div>
                <span className={styles.overviewMetaVal}>{project.tutor_persona || 'Standard'}</span>
              </div>
            </div>

            {/* Language */}
            <div className={styles.overviewMetaCard}>
              <div className={styles.overviewMetaIcon}>
                <Globe size={20} />
              </div>
              <div className={styles.overviewMetaContent}>
                <div className={styles.overviewMetaLabelRow}>
                  <span>Language</span>
                  <InfoTooltip content="The primary communication language used by the AI tutor." />
                </div>
                <span className={styles.overviewMetaVal}>{project.language || 'English'}</span>
              </div>
            </div>

            {/* Prior Knowledge */}
            <div className={styles.overviewMetaCard}>
              <div className={styles.overviewMetaIcon}>
                <Brain size={20} />
              </div>
              <div className={styles.overviewMetaContent}>
                <div className={styles.overviewMetaLabelRow}>
                  <span>Prior Knowledge</span>
                  <InfoTooltip content="Your initial familiarity with the subject to calibrate instructions." />
                </div>
                <span className={styles.overviewMetaVal}>{project.prior_knowledge || 'None'}</span>
              </div>
            </div>

            {/* Subject */}
            <div className={styles.overviewMetaCard}>
              <div className={styles.overviewMetaIcon}>
                <BookOpen size={20} />
              </div>
              <div className={styles.overviewMetaContent}>
                <div className={styles.overviewMetaLabelRow}>
                  <span>Subject</span>
                  <InfoTooltip content="The primary academic subject of the project." />
                </div>
                <span className={styles.overviewMetaVal}>{project.subject || 'General'}</span>
              </div>
            </div>

            {/* Grade Level */}
            <div className={styles.overviewMetaCard}>
              <div className={styles.overviewMetaIcon}>
                <GraduationCap size={20} />
              </div>
              <div className={styles.overviewMetaContent}>
                <div className={styles.overviewMetaLabelRow}>
                  <span>Grade Level</span>
                  <InfoTooltip content="The target academic difficulty and study tier." />
                </div>
                <span className={styles.overviewMetaVal}>{project.grade_level || 'General Study'}</span>
              </div>
            </div>

            {/* Curriculum */}
            <div className={styles.overviewMetaCard}>
              <div className={styles.overviewMetaIcon}>
                <Layers size={20} />
              </div>
              <div className={styles.overviewMetaContent}>
                <div className={styles.overviewMetaLabelRow}>
                  <span>Curriculum</span>
                  <InfoTooltip content="The regional academic standards applied." />
                </div>
                <span className={styles.overviewMetaVal}>{project.curriculum || 'Standard'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Sessions List Section */}
        <div className={styles.sidebarCard}>
          <div className={styles.sidebarCardHeader}>
            <Brain size={16} />
            <h3 className={styles.cardTitle}>Tutoring Chat Sessions ({project.sessions?.length || 0} / 10)</h3>
            <div style={{ marginLeft: 'auto' }}>
              <button 
                className={styles.createSessionBtn}
                style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem' }}
                onClick={() => {
                  setNewSessionName(`Session ${(project.sessions?.length || 0) + 1}`);
                  setNewSessionTime(15);
                  setIsNewSessionModalOpen(true);
                }}
                disabled={(project.sessions?.length || 0) >= 10}
                title={(project.sessions?.length || 0) >= 10 ? "Project session limit reached (max 10 sessions)" : "Create a new tutoring chat session"}
              >
                <Plus size={14} /> <span>Create Session</span>
              </button>
            </div>
          </div>
          
          <div className={styles.sidebarCardBody} style={{ padding: 0 }}>
            {sortedSessions.length === 0 ? (
              <div className={styles.emptySessionsState}>
                <Brain size={40} className={styles.emptyStateIcon} />
                <p className={styles.emptyStateText}>No active chat sessions inside this project yet.</p>
                <button 
                  onClick={() => {
                    setNewSessionName(`Session 1`);
                    setNewSessionTime(15);
                    setIsNewSessionModalOpen(true);
                  }}
                  className={`${styles.emptySessionsBtn} ${styles.emptyStateBtn}`}
                >
                  <Plus size={16} /> Create First Session
                </button>
              </div>
            ) : (
              <div className={styles.sessionsList}>
                {sortedSessions.map((s: Session) => {
                  const remaining = Math.max(0, s.max_time_minutes - s.time_consumed_minutes);
                  const isDone = remaining <= 0;
                  const percentConsumed = Math.min(100, Math.round((s.time_consumed_minutes / s.max_time_minutes) * 100));

                  return (
                    <div key={s.id} className={styles.sessionRow}>
                      <div className={styles.sessionRowLeft}>
                        <div className={styles.sessionIconWrapper}>
                          <Brain size={20} className={styles.sessionIcon} />
                        </div>
                        <div className={styles.sessionRowLeftInfo}>
                          <h4 className={styles.sessionRowTitle}>{s.name}</h4>
                          <span className={styles.sessionRowDate}>
                            Created {new Date(s.created_at).toLocaleDateString()}
                          </span>
                          {s.learning_goal && (
                            <span className={styles.sessionRowGoal} title={s.learning_goal}>
                              Goal: {s.learning_goal}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className={styles.sessionRowCenter}>
                        <div className={styles.progressLabel}>
                          <span>{s.time_consumed_minutes}m / {s.max_time_minutes}m consumed</span>
                          <span className={styles.remainingText}>{isDone ? 'Finished' : `${remaining}m left`}</span>
                        </div>
                        <div className={styles.progressBarBg}>
                          <div 
                            className={styles.progressBarFill} 
                            style={{ width: `${percentConsumed}%` }}
                            data-done={isDone}
                          />
                        </div>
                      </div>

                      <div className={styles.sessionRowRight}>
                        {isDone && (
                          <span className={`${styles.statusBadge} ${styles.statusCompleted}`}>
                            Completed
                          </span>
                        )}
                        <button className={styles.joinBtn} onClick={() => router.push(`/classroom/${s.id}`)}>
                          Enter Session
                        </button>
                        <div className={`${styles.menuContainer} ${menuOpenId === s.id ? styles.menuContainerOpen : ''}`} ref={menuOpenId === s.id ? menuRef : null}>
                          <button 
                            className={styles.menuButton} 
                            onClick={(e) => { e.stopPropagation(); setMenuOpenId(menuOpenId === s.id ? null : s.id); }}
                            aria-label="More options"
                          >
                            <MoreVertical size={16} />
                          </button>
                          {menuOpenId === s.id && (
                            <div className={styles.dropdownMenu}>
                              <button 
                                className={styles.dropdownItem} 
                                onClick={(e) => { 
                                  e.stopPropagation(); 
                                  setMenuOpenId(null); 
                                  setRenameSessionId(s.id); 
                                  setRenameSessionName(s.name); 
                                }}
                              >
                                Rename
                              </button>
                              <button 
                                className={`${styles.dropdownItem} ${styles.dangerItem}`} 
                                onClick={async (e) => { 
                                  e.stopPropagation(); 
                                  setMenuOpenId(null); 
                                  const isConfirmed = await confirm({
                                    title: "Delete Session",
                                    message: "Are you sure you want to completely delete this session and all its data?",
                                    confirmText: "Delete Session",
                                    cancelText: "Keep Session",
                                    isDestructive: true,
                                    requiredInputText: s.name
                                  });
                                  if (isConfirmed) {
                                    deleteSession(s.id);
                                  }
                                }}
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {renameSessionId && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h3 className={styles.modalTitle}>Rename Session</h3>
            <input 
              autoFocus
              className={styles.modalInput}
              value={renameSessionName}
              onChange={(e) => setRenameSessionName(e.target.value)}
              placeholder="Session Name"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && renameSessionName.trim()) {
                  renameSession(renameSessionId, renameSessionName.trim());
                  setRenameSessionId(null);
                } else if (e.key === 'Escape') {
                  setRenameSessionId(null);
                }
              }}
            />
            <div className={styles.modalActions}>
              <button 
                className={styles.modalBtnCancel} 
                onClick={() => setRenameSessionId(null)}
              >
                Cancel
              </button>
              <button 
                className={styles.modalBtnSave}
                disabled={!renameSessionName.trim()}
                onClick={() => {
                  renameSession(renameSessionId, renameSessionName.trim());
                  setRenameSessionId(null);
                }}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
