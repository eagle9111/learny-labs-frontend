'use client';

import React from 'react';
import { User, Globe, Brain, Layers, Plus, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useProjectDetailsStore } from '../../store/projectDetailsStore';
import { Session } from '@/core/interfaces/session.interface';
import { InfoTooltip } from '@/core/shared/components/InfoTooltip/InfoTooltip';
import styles from '../ProjectViews.module.css';

export const ProjectDashboardView = () => {
  const router = useRouter();
  const project = useProjectDetailsStore((state) => state.project);
  const setNewSessionName = useProjectDetailsStore((state) => state.setNewSessionName);
  const setNewSessionTime = useProjectDetailsStore((state) => state.setNewSessionTime);
  const setIsNewSessionModalOpen = useProjectDetailsStore((state) => state.setIsNewSessionModalOpen);

  if (!project) return null;

  return (
    <div className={styles.tabContent}>
      <div className={styles.pageContainer}>
        
        {/* Read-only Project Overview */}
        <div className={styles.sidebarCard} style={{ marginBottom: '2rem' }}>
          <div className={styles.sidebarCardHeader}>
            <Search size={16} />
            <h3>Project Overview</h3>
          </div>
          
          <div className={styles.sidebarCardBody}>
            <div className={styles.metadataList}>
              {/* Tutor Persona */}
              <div className={styles.metaListItem}>
                <div className={styles.metaListLabel}>
                  <User size={16} /> Tutor Persona
                  <InfoTooltip content="The personality and teaching behavior of the AI tutor." />
                </div>
                <div className={styles.metaListValueArea}>
                  <span className={styles.metaListValue}>{project.tutor_persona}</span>
                </div>
              </div>

              {/* Language */}
              <div className={styles.metaListItem}>
                <div className={styles.metaListLabel}>
                  <Globe size={16} /> Language
                  <InfoTooltip content="The primary communication language used by the AI tutor." />
                </div>
                <div className={styles.metaListValueArea}>
                  <span className={styles.metaListValue}>{project.language}</span>
                </div>
              </div>

              {/* Prior Knowledge */}
              <div className={styles.metaListItem}>
                <div className={styles.metaListLabel}>
                  <Brain size={16} /> Prior Knowledge
                  <InfoTooltip content="Your initial familiarity with the subject to calibrate instructions." />
                </div>
                <div className={styles.metaListValueArea}>
                  <span className={styles.metaListValue}>{project.prior_knowledge}</span>
                </div>
              </div>

              {/* Subject */}
              <div className={styles.metaListItem}>
                <div className={styles.metaListLabel}>
                  <Layers size={16} /> Subject
                  <InfoTooltip content="The primary academic subject of the project." />
                </div>
                <div className={styles.metaListValueArea}>
                  <span className={styles.metaListValue}>{project.subject || 'Not yet determined'}</span>
                </div>
              </div>

              {/* Grade Level */}
              <div className={styles.metaListItem}>
                <div className={styles.metaListLabel}>
                  <Layers size={16} /> Grade Level
                  <InfoTooltip content="The target academic difficulty and study tier." />
                </div>
                <div className={styles.metaListValueArea}>
                  <span className={styles.metaListValue}>{project.grade_level || 'Not yet determined'}</span>
                </div>
              </div>

              {/* Curriculum */}
              <div className={styles.metaListItem}>
                <div className={styles.metaListLabel}>
                  <Layers size={16} /> Curriculum
                  <InfoTooltip content="The regional standards applied." />
                </div>
                <div className={styles.metaListValueArea}>
                  <span className={styles.metaListValue}>{project.curriculum || 'Not yet determined'}</span>
                </div>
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
            {!project.sessions || project.sessions.length === 0 ? (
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
                {project.sessions.map((s: Session) => {
                  const remaining = Math.max(0, s.max_time_minutes - s.time_consumed_minutes);
                  const isDone = remaining <= 0;
                  const percentConsumed = Math.min(100, Math.round((s.time_consumed_minutes / s.max_time_minutes) * 100));

                  return (
                    <div key={s.id} className={styles.sessionRow}>
                      <div className={styles.sessionRowLeft}>
                        <div className={styles.sessionIconWrapper}>
                          <Brain size={20} className={styles.sessionIcon} />
                        </div>
                        <div>
                          <h4 className={styles.sessionRowTitle}>{s.name}</h4>
                          <span className={styles.sessionRowDate}>
                            Created {new Date(s.created_at).toLocaleDateString()}
                          </span>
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
  );
};
