'use client';

import React from 'react';
import {
  MoreVertical,
  Plus,
  Lock,
  Loader2,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useProjectDetailsStore } from '../../store/projectDetailsStore';
import { useConfirmDialogStore } from '@/core/store/confirmDialogStore';
import { Session } from '@/core/interfaces/session.interface';
import { InfoTooltip } from '@/core/shared/components/InfoTooltip/InfoTooltip';
import { useTokenBudget } from '@/core/hooks/useTokenBudget';
import { ProjectDetailsFormatterService } from '../../services/project_details_formatter.service';
import { ProjectOverviewSkeleton } from '../../components/skeletons/ProjectOverviewSkeleton/ProjectOverviewSkeleton';
import { AppReviewModal } from '@/features/review/components/AppReviewModal/AppReviewModal';
import { useOverviewReviewPrompt } from '@/features/review/hooks/useOverviewReviewPrompt';
import { showAlert } from '@/core/shared/alert';
import styles from '../ProjectViews.module.css';

export const ProjectDashboardView = () => {
  const router = useRouter();
  const { isLocked } = useTokenBudget();
  const { isReviewOpen, reviewSessionId, closeReview } = useOverviewReviewPrompt();
  const project = useProjectDetailsStore((state) => state.project);
  const analyzerOptions = useProjectDetailsStore((state) => state.analyzerOptions);
  const setNewSessionName = useProjectDetailsStore((state) => state.setNewSessionName);
  const setNewSessionTime = useProjectDetailsStore((state) => state.setNewSessionTime);
  const setIsNewSessionModalOpen = useProjectDetailsStore((state) => state.setIsNewSessionModalOpen);
  const deleteSession = useProjectDetailsStore((state) => state.deleteSession);
  const renameSession = useProjectDetailsStore((state) => state.renameSession);
  const refreshSessions = useProjectDetailsStore((state) => state.refreshSessions);
  const confirm = useConfirmDialogStore((s) => s.confirm);

  const [menuOpenId, setMenuOpenId] = React.useState<string | null>(null);
  const [renameSessionId, setRenameSessionId] = React.useState<string | null>(null);
  const [renameSessionName, setRenameSessionName] = React.useState('');
  const [deletingSessionId, setDeletingSessionId] = React.useState<string | null>(null);

  // Auto-refresh sessions time consumed/remaining when returning from a session
  React.useEffect(() => {
    const handleRevalidate = () => {
      refreshSessions();
    };

    window.addEventListener('pageshow', handleRevalidate);
    window.addEventListener('focus', handleRevalidate);

    return () => {
      window.removeEventListener('pageshow', handleRevalidate);
      window.removeEventListener('focus', handleRevalidate);
    };
  }, [refreshSessions]);

  const [enteringSessionId, setEnteringSessionId] = React.useState<string | null>(null);
  const isEnteringRef = React.useRef(false);

  const handleSessionClick = async (sessionId: string) => {
    if (isLocked || isEnteringRef.current) return;
    isEnteringRef.current = true;
    setEnteringSessionId(sessionId);

    try {
      // If the session is already completed, go directly to reports page with this session selected
      const targetSession = project?.sessions?.find((s) => s.id === sessionId);
      const isDone = targetSession
        ? (targetSession.max_time_minutes - targetSession.time_consumed_minutes) <= 0
        : false;

      if (isDone && project?.id) {
        await router.push(`/sessions/${project.id}/reports?session_id=${sessionId}`);
        return;
      }

      await router.push(`/classroom/${sessionId}`);
    } catch {
      isEnteringRef.current = false;
      setEnteringSessionId(null);
    }
  };

  const menuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpenId(null);
      }
    };
    if (menuOpenId) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [menuOpenId]);

  const sessions = project?.sessions;
  const sortedSessions = React.useMemo(() => {
    if (!sessions) return [];
    return [...sessions].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [sessions]);

  if (!project) {
    return <ProjectOverviewSkeleton />;
  }

  return (
    <div className={styles.transcriptsTabContent}>
      <div className={styles.transcriptsSidebarCard}>
        {/* Scrollable Dashboard Body */}
        <div className={styles.transcriptsSidebarCardBody}>
          <div className={styles.dashboardBodyContainer}>
            {/* Project Overview Configuration Cards */}
            <div className={styles.overviewSectionCard}>
              <div className={styles.overviewCardHeader}>
                <div className={styles.sidebarCardHeaderTitleGroup}>
                  <h3>Configuration</h3>
                </div>
              </div>

              <div className={styles.overviewCardBody}>
                <div className={styles.overviewGrid}>
                  {/* Tutor Persona */}
                  <div className={styles.overviewMetaCard}>
                    <div className={styles.overviewMetaContent}>
                      <div className={styles.overviewMetaLabelRow}>
                        <span>TUTOR PERSONA</span>
                        <InfoTooltip content="The personality and teaching behavior of the AI tutor." />
                      </div>
                      <span className={styles.overviewMetaVal}>
                        {ProjectDetailsFormatterService.formatLabel(project.tutor_persona) || 'Standard'}
                      </span>
                    </div>
                  </div>

                  {/* Language */}
                  <div className={styles.overviewMetaCard}>
                    <div className={styles.overviewMetaContent}>
                      <div className={styles.overviewMetaLabelRow}>
                        <span>LANGUAGE</span>
                        <InfoTooltip content="The primary communication language used by the AI tutor." />
                      </div>
                      <span className={styles.overviewMetaVal}>
                        {ProjectDetailsFormatterService.formatLabel(project.language) || 'English'}
                      </span>
                    </div>
                  </div>

                  {/* Prior Knowledge */}
                  <div className={styles.overviewMetaCard}>
                    <div className={styles.overviewMetaContent}>
                      <div className={styles.overviewMetaLabelRow}>
                        <span>PRIOR KNOWLEDGE</span>
                        <InfoTooltip content="Your initial familiarity with the subject to calibrate instructions." />
                      </div>
                      <span className={styles.overviewMetaVal}>
                        {ProjectDetailsFormatterService.formatLabel(project.prior_knowledge) || 'None'}
                      </span>
                    </div>
                  </div>

                  {/* Subject */}
                  <div className={styles.overviewMetaCard}>
                    <div className={styles.overviewMetaContent}>
                      <div className={styles.overviewMetaLabelRow}>
                        <span>SUBJECT</span>
                        <InfoTooltip content="The primary academic subject of the project." />
                      </div>
                      <span className={styles.overviewMetaVal}>
                        {ProjectDetailsFormatterService.formatLabel(project.subject) || 'General'}
                      </span>
                    </div>
                  </div>

                  {/* Grade Level */}
                  <div className={styles.overviewMetaCard}>
                    <div className={styles.overviewMetaContent}>
                      <div className={styles.overviewMetaLabelRow}>
                        <span>GRADE LEVEL</span>
                        <InfoTooltip content="The target academic difficulty and study tier." />
                      </div>
                      <span className={styles.overviewMetaVal}>
                        {ProjectDetailsFormatterService.formatLabel(project.grade_level) || 'General Study'}
                      </span>
                    </div>
                  </div>

                  {/* Curriculum */}
                  <div className={styles.overviewMetaCard}>
                    <div className={styles.overviewMetaContent}>
                      <div className={styles.overviewMetaLabelRow}>
                        <span>CURRICULUM</span>
                        <InfoTooltip content="The regional academic standards applied." />
                      </div>
                      <span className={styles.overviewMetaVal}>
                        {ProjectDetailsFormatterService.formatCurriculumLabel(project.curriculum, analyzerOptions)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Sessions List Section */}
            <div className={styles.sessionsSectionCard}>
              <div className={styles.sessionsSectionHeader}>
                <div className={styles.sessionsHeaderTitleGroup}>
                  <h3 className={styles.cardTitle}>Sessions</h3>
                  <span className={styles.sessionsCountBadge}>
                    {project.sessions?.length || 0}/10
                  </span>
                </div>
              </div>

              <div className={styles.sessionsCardBody}>
                {sortedSessions.length === 0 ? (
                  <div className={styles.emptySessionsState}>
                    <h4 className={styles.emptySessionsTitle}>No sessions created yet</h4>
                    <p className={styles.emptySessionsText}>
                      Start a focused tutoring session tailored to your study configuration.
                    </p>
                    <button
                      onClick={() => {
                        if (isLocked) return;
                        setNewSessionName(`Session 1`);
                        setNewSessionTime(15);
                        setIsNewSessionModalOpen(true);
                      }}
                      disabled={isLocked}
                      className={styles.emptySessionsBtn}
                      title={isLocked ? 'Daily token credit limit reached.' : 'Create First Session'}
                    >
                      {isLocked ? <Lock size={15} /> : <Plus size={15} />}
                      <span>Create First Session</span>
                    </button>
                  </div>
                ) : (
                  <div className={styles.sessionsListGroup}>
                    {sortedSessions.map((s: Session) => {
                      const remaining = Math.max(0, s.max_time_minutes - s.time_consumed_minutes);
                      const isDone = remaining <= 0;
                      const percentConsumed = Math.min(100, Math.round((s.time_consumed_minutes / s.max_time_minutes) * 100));
                      const formattedDate = new Date(s.created_at).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      });

                      return (
                        <div
                          key={s.id}
                          className={`${styles.sessionListItem} ${menuOpenId === s.id ? styles.sessionListItemMenuOpen : ''}`}
                        >
                          {/* Left: Title & Learning Goal */}
                          <div className={styles.sessionItemLeft}>
                            <div className={styles.sessionItemTitleRow}>
                              <h4 className={styles.sessionItemTitle} title={s.name}>{s.name}</h4>
                              <span className={styles.sessionItemDot}>&middot;</span>
                              <span className={styles.sessionItemDate}>{formattedDate}</span>
                            </div>

                            {s.learning_goal && (
                              <p className={styles.sessionItemGoal} title={s.learning_goal}>
                                {s.learning_goal}
                              </p>
                            )}
                          </div>

                          {/* Right: Progress, CTA & Menu */}
                          <div className={styles.sessionItemRight}>
                            <div className={styles.sessionProgressSection}>
                              <div className={styles.progressBarBg}>
                                <div
                                  className={styles.progressBarFill}
                                  style={{ width: `${percentConsumed}%` }}
                                  data-done={isDone}
                                />
                              </div>
                              <span className={styles.progressConsumed}>
                                {s.time_consumed_minutes}m / {s.max_time_minutes}m
                              </span>
                            </div>

                            <div className={styles.sessionItemActions}>
                              <button
                                className={isDone ? styles.actionBtnReview : styles.actionBtnEnter}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSessionClick(s.id);
                                }}
                                disabled={isLocked || enteringSessionId !== null}
                                data-locked={isLocked ? 'true' : 'false'}
                                title={isLocked ? 'Daily limit reached.' : isDone ? 'Review session transcripts' : 'Enter tutoring session'}
                              >
                                {isLocked ? (
                                  <Lock size={13} />
                                ) : enteringSessionId === s.id ? (
                                  <Loader2 className="animate-spin" size={13} />
                                ) : null}
                                <span>
                                  {enteringSessionId === s.id
                                    ? isDone
                                      ? 'Opening...'
                                      : 'Entering...'
                                    : isDone
                                    ? 'Review'
                                    : 'Enter'}
                                </span>
                              </button>

                              <div
                                className={`${styles.menuContainer} ${menuOpenId === s.id ? styles.menuContainerOpen : ''}`}
                                ref={menuOpenId === s.id ? menuRef : null}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  className={styles.menuButton}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setMenuOpenId(menuOpenId === s.id ? null : s.id);
                                  }}
                                  disabled={deletingSessionId === s.id}
                                  aria-label="More options"
                                >
                                  {deletingSessionId === s.id ? (
                                    <Loader2 size={16} className="animate-spin" />
                                  ) : (
                                    <MoreVertical size={16} />
                                  )}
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
                                      disabled={deletingSessionId === s.id}
                                      onClick={async (e) => {
                                        e.stopPropagation();
                                        setMenuOpenId(null);
                                        await confirm({
                                          title: 'Delete Session',
                                          message: 'Are you sure you want to completely delete this session and all its data? Paid credits won\'t be restored.',
                                          confirmText: 'Delete Session',
                                          cancelText: 'Keep Session',
                                          isDestructive: true,
                                          requiredInputText: s.name,
                                          action: async () => {
                                            setDeletingSessionId(s.id);
                                            try {
                                              await deleteSession(s.id);
                                              showAlert.success('Session deleted successfully');
                                            } catch (err: unknown) {
                                              const msg = err instanceof Error ? err.message : 'Failed to delete session';
                                              showAlert.error(msg);
                                              throw err;
                                            } finally {
                                              setDeletingSessionId(null);
                                            }
                                          },
                                        });
                                      }}
                                    >
                                      Delete
                                    </button>
                                  </div>
                                )}
                              </div>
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
        </div>

        {/* Rename Session Modal */}
        {renameSessionId && (
          <div className={styles.modalOverlay}>
            <div className={styles.modalContent}>
              <h3 className={styles.modalTitle}>Rename Session</h3>
              <input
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

        {/* App Review & Rating Modal upon returning to Overview */}
        <AppReviewModal
          isOpen={isReviewOpen}
          onClose={closeReview}
          sessionId={reviewSessionId}
        />

      </div>
    </div>
  );
};

