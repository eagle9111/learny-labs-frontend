'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, Check, X, Clock, Target, User, Globe, Play, Brain, Folder, Loader2 } from 'lucide-react';
import { Session, PriorKnowledgeLevel, TutorLanguage, TutorPersona } from '@/core/interfaces/session.interface';
import { SessionFileDropzone } from '@/features/session_setup/components/SessionFileDropzone/SessionFileDropzone';
import { SessionTopbar } from '@/core/shared/components/SessionTopbar/SessionTopbar';
import { useSessionDetails } from '../../hooks/useSessionDetails';
import { Select } from '@/core/shared/components/Select/Select';
import { SessionLogs } from '@/core/shared/components/SessionLogs/SessionLogs';
import { InfoTooltip } from '@/core/shared/components/InfoTooltip/InfoTooltip';
import styles from './SessionDetailsScreen.module.css';

interface SessionDetailsScreenProps {
  session: Session;
  onUpdate?: (updated: Session) => void;
}

export const SessionDetailsScreen: React.FC<SessionDetailsScreenProps> = ({ session, onUpdate }) => {
  const router = useRouter();
  const { state, actions } = useSessionDetails(session, onUpdate);
  const [isDocsSidebarOpen, setIsDocsSidebarOpen] = useState(false);

  const openDocsSidebar = async () => {
    const success = await actions.fetchDocuments();
    if (success) {
      setIsDocsSidebarOpen(true);
    }
  };
  
  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const timeLeftPercent = Math.max(0, 100 - state.timePercent);
  const strokeDashoffset = circumference - (timeLeftPercent / 100) * circumference;

  return (
    <div className={styles.container}>
      <SessionTopbar
        onBack={() => router.push('/')}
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
                <InfoTooltip content={session.name} style={{ maxWidth: '320px', overflow: 'hidden' }}>
                  <h1 className={styles.title}>{session.name}</h1>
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
              onClick={openDocsSidebar}
              title="Toggle Study Materials"
            >
              <Folder size={20} /> 
              <span className={styles.toggleSidebarText}>Files</span>
            </button>
            <button className={styles.startLearningBtn} onClick={() => router.push(`/classroom/${session.id}`)}>
              <Play size={20} /> <span className={styles.startLearningText}>Start Learning</span>
            </button>
          </div>
        }
      />

      <div className={styles.scrollArea}>
        <div className={styles.contentWrapper}>
          
          {/* Mobile Page Title */}
          <div className={styles.mobileTitleSection}>
            {state.isEditingTitle ? (
              <div className={styles.mobileTitleEditRow}>
                <input 
                  type="text" 
                  value={state.editedTitle}
                  onChange={(e) => actions.setEditedTitle(e.target.value)}
                  className={styles.titleInputMobile}
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') actions.saveSessionTitle();
                    if (e.key === 'Escape') actions.cancelTitleEdit();
                  }}
                />
                <button onClick={actions.saveSessionTitle} className={styles.saveBtnMobile} disabled={state.isSaving}>
                  <Check size={16} />
                </button>
                <button onClick={actions.cancelTitleEdit} className={styles.cancelBtnMobile} disabled={state.isSaving}>
                  <X size={16} />
                </button>
              </div>
            ) : (
              <div className={styles.mobileTitleRow}>
                <InfoTooltip content={session.name} style={{ width: '100%', overflow: 'hidden' }}>
                  <h1 className={styles.mobilePageTitle}>{session.name}</h1>
                </InfoTooltip>
                <button className={styles.editIconBtnMobile} onClick={() => actions.setIsEditingTitle(true)}>
                  <Pencil size={18} />
                </button>
              </div>
            )}
          </div>

          {/* Dashboard Stats Row */}
          <div className={styles.statsRow}>
            <div className={styles.statCard}>
              <div className={styles.statCardTooltip}>
                <InfoTooltip content="The remaining duration of your session based on consumed learning time." />
              </div>
              <div className={styles.statIconCircular}>
                <svg width="40" height="40" viewBox="0 0 40 40" className={styles.circularSvg}>
                  {/* Background Circle */}
                  <circle
                    cx="20"
                    cy="20"
                    r={radius}
                    fill="transparent"
                    stroke="var(--color-border-subtle, rgba(0,0,0,0.06))"
                    strokeWidth="3.5"
                  />
                  {/* Foreground Progress Circle */}
                  <circle
                    cx="20"
                    cy="20"
                    r={radius}
                    fill="transparent"
                    stroke="var(--color-brand-primary)"
                    strokeWidth="3.5"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    transform="rotate(-90 20 20)"
                    className={styles.circularProgress}
                  />
                </svg>
                <div className={styles.circularText}>
                  {Math.round(timeLeftPercent)}%
                </div>
              </div>
              <div className={styles.statMeta}>
                <span className={styles.statLabel}>Time Left</span>
                <span className={styles.statValue}>
                  {Math.max(0, session.max_time_minutes - session.time_consumed_minutes)} mins left
                </span>
              </div>
            </div>
            <div 
              className={`${styles.statCard} ${styles.clickableCard}`}
              onClick={openDocsSidebar}
              title="Click to view study materials"
            >
              <div className={styles.statCardTooltip}>
                <InfoTooltip content="All uploaded reference files, documents, and slides used by the AI tutor." />
              </div>
              <div className={styles.statIcon}><Folder size={20} /></div>
              <div className={styles.statMeta}>
                <span className={styles.statLabel}>Study Materials</span>
                <span className={styles.statValue}>{state.documents.length} files</span>
              </div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statCardTooltip}>
                <InfoTooltip content="AI Sync Status shows whether Bloom's AI has finished evaluating your uploaded study materials and conversation history to calibrate your exact subject, grade level, curriculum, and target learning objectives." />
              </div>
              <div className={styles.statIcon}><Brain size={20} /></div>
              <div className={styles.statMeta}>
                <span className={styles.statLabel}>AI Sync Status</span>
                <span className={styles.statValue} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  {state.analyzer?.subject && state.analyzer?.grade_level ? (
                    <>Locked <Check size={16} style={{ color: '#10b981' }} /></>
                  ) : (
                    <>Analyzing... <Clock size={16} style={{ color: '#f59e0b' }} /></>
                  )}
                </span>
              </div>
            </div>
          </div>

          <div className={styles.mainContentTable}>
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h2 className={styles.cardTitle}>Session Overview</h2>
                {state.isEditingOverview ? (
                  <div className={styles.overviewActionRow}>
                    <button className={styles.overviewSaveBtn} onClick={actions.saveSessionOverview} disabled={state.isSaving}>
                      <Check size={16} /> Save
                    </button>
                    <button className={styles.overviewCancelBtn} onClick={actions.cancelOverviewEdit} disabled={state.isSaving}>
                      <X size={16} /> Cancel
                    </button>
                  </div>
                ) : (
                  <button className={styles.editOverviewBtn} onClick={() => actions.setIsEditingOverview(true)}>
                    <Pencil size={14} /> Edit
                  </button>
                )}
              </div>
              <div className={styles.metaList}>
                <div className={styles.metaItemFull}>
                  <span className={styles.metaLabel}>
                    <Target size={14} /> Learning Goal
                    <InfoTooltip content="The target concept or main study goal of this tutoring session." />
                  </span>
                  {state.isEditingOverview ? (
                    <input 
                      type="text" 
                      className={styles.inputField} 
                      value={state.editedLearningGoal}
                      onChange={(e) => actions.setEditedLearningGoal(e.target.value)}
                    />
                  ) : (
                    <InfoTooltip content={session.learning_goal || 'None specified'} style={{ width: '100%', overflow: 'hidden' }}>
                      <span className={styles.metaValue}>{session.learning_goal || 'None specified'}</span>
                    </InfoTooltip>
                  )}
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>
                    <User size={14} /> Tutor Persona
                    <InfoTooltip content="The personality and teaching behavior of the AI tutor." />
                  </span>
                  {state.isEditingOverview ? (
                    <Select 
                      options={state.tutorPersonaOptions}
                      value={state.editedTutorPersona}
                      onChange={(e) => actions.setEditedTutorPersona(e.target.value as TutorPersona)}
                      className={styles.selectField}
                    />
                  ) : (
                    <InfoTooltip content={session.tutor_persona || ''} style={{ width: '100%', overflow: 'hidden' }}>
                      <span className={styles.metaValue}>{session.tutor_persona}</span>
                    </InfoTooltip>
                  )}
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>
                    <Globe size={14} /> Language
                    <InfoTooltip content="The primary communication language used by the AI tutor." />
                  </span>
                  {state.isEditingOverview ? (
                    <Select 
                      options={state.tutorLanguageOptions}
                      value={state.editedLanguage}
                      onChange={(e) => actions.setEditedLanguage(e.target.value as TutorLanguage)}
                      className={styles.selectField}
                    />
                  ) : (
                    <InfoTooltip content={session.language} style={{ width: '100%', overflow: 'hidden' }}>
                      <span className={styles.metaValue}>{session.language}</span>
                    </InfoTooltip>
                  )}
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>
                    <Brain size={14} /> Prior Knowledge
                    <InfoTooltip content="Your initial familiarity with the subject to calibrate instructions." />
                  </span>
                  {state.isEditingOverview ? (
                    <Select 
                      options={state.priorKnowledgeOptions}
                      value={state.editedPriorKnowledge}
                      onChange={(e) => actions.setEditedPriorKnowledge(e.target.value as PriorKnowledgeLevel)}
                      className={styles.selectField}
                    />
                  ) : (
                    <InfoTooltip content={session.prior_knowledge} style={{ width: '100%', overflow: 'hidden' }}>
                      <span className={styles.metaValue}>{session.prior_knowledge}</span>
                    </InfoTooltip>
                  )}
                </div>
              </div>
            </div>

            {/* AI Analyzed Scope Card */}
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h2 className={styles.cardTitle}>AI Analyzed Scope</h2>
                {state.analyzer && (
                  state.isEditingAnalyzer ? (
                    <div className={styles.overviewActionRow}>
                      <button className={styles.overviewSaveBtn} onClick={actions.saveAnalyzerDetails} disabled={state.isSaving}>
                        <Check size={16} /> Save
                      </button>
                      <button className={styles.overviewCancelBtn} onClick={actions.cancelAnalyzerEdit} disabled={state.isSaving}>
                        <X size={16} /> Cancel
                      </button>
                    </div>
                  ) : (
                    <button className={styles.editOverviewBtn} onClick={() => actions.setIsEditingAnalyzer(true)}>
                      <Pencil size={14} /> Edit Scope
                    </button>
                  )
                )}
              </div>

              {!state.analyzer ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-secondary)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                  <Loader2 className="animate-spin" size={24} style={{ color: 'var(--color-brand-primary)' }} />
                  <span>Loading scope analyzer...</span>
                </div>
              ) : (
                <div className={styles.metaList}>
                  <div className={styles.metaItem}>
                    <span className={styles.metaLabel}>
                      <Brain size={14} /> Subject
                      <InfoTooltip content="The primary academic subject or topic category detected by the AI." />
                    </span>
                    {state.isEditingAnalyzer ? (
                      <Select 
                        options={[{ value: '', label: 'Select subject...' }, ...state.subjectOptions]}
                        value={state.editedSubject}
                        onChange={(e) => actions.setEditedSubject(e.target.value)}
                        className={styles.selectField}
                      />
                    ) : (
                      <InfoTooltip content={state.analyzer.subject || 'Not yet determined'} style={{ width: '100%', overflow: 'hidden' }}>
                        <span className={styles.metaValue}>{state.analyzer.subject || 'Not yet determined'}</span>
                      </InfoTooltip>
                    )}
                  </div>
                  <div className={styles.metaItem}>
                    <span className={styles.metaLabel}>
                      <Brain size={14} /> Grade Level
                      <InfoTooltip content="The target academic difficulty and study tier calibrated by the AI." />
                    </span>
                    {state.isEditingAnalyzer ? (
                      <Select 
                        options={[{ value: '', label: 'Select grade level...' }, ...state.gradeLevelOptions]}
                        value={state.editedGradeLevel}
                        onChange={(e) => actions.setEditedGradeLevel(e.target.value)}
                        className={styles.selectField}
                      />
                    ) : (
                      <InfoTooltip content={state.analyzer.grade_level || 'Not yet determined'} style={{ width: '100%', overflow: 'hidden' }}>
                        <span className={styles.metaValue}>{state.analyzer.grade_level || 'Not yet determined'}</span>
                      </InfoTooltip>
                    )}
                  </div>
                  <div className={styles.metaItem}>
                    <span className={styles.metaLabel}>
                      <Brain size={14} /> Curriculum
                      <InfoTooltip content="The regional educational standards applied to structurize lessons." />
                    </span>
                    {state.isEditingAnalyzer ? (
                      <Select 
                        options={[{ value: '', label: 'Select curriculum...' }, ...state.curriculumOptions]}
                        value={state.editedCurriculum}
                        onChange={(e) => actions.setEditedCurriculum(e.target.value)}
                        className={styles.selectField}
                      />
                    ) : (
                      <InfoTooltip content={state.analyzer.curriculum || 'Not yet determined'} style={{ width: '100%', overflow: 'hidden' }}>
                        <span className={styles.metaValue}>{state.analyzer.curriculum || 'Not yet determined'}</span>
                      </InfoTooltip>
                    )}
                  </div>
                  <div className={styles.metaItemFull}>
                    <span className={styles.metaLabel}>
                      <Target size={14} /> Learning Objectives
                      <InfoTooltip content="Atomic milestones and curriculum target skills generated dynamically." />
                    </span>
                    {state.isEditingAnalyzer ? (
                      <input 
                        type="text" 
                        className={styles.inputField} 
                        value={state.editedObjectives}
                        onChange={(e) => actions.setEditedObjectives(e.target.value)}
                      />
                    ) : (
                      <InfoTooltip content={state.analyzer.learning_objectives || 'Not yet determined'} style={{ width: '100%', overflow: 'hidden' }}>
                        <span className={styles.metaValue}>{state.analyzer.learning_objectives || 'Not yet determined'}</span>
                      </InfoTooltip>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Interaction Logs Panel */}
          <div style={{ marginTop: '2.5rem' }}>
            <SessionLogs transcripts={state.transcripts} />
          </div>
        </div>
      </div>

      {/* Collapsible Sidebar Drawer */}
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
                documents={state.documents}
                addDocument={actions.addDocument}
                removeDocument={actions.removeDocument}
                sessionId={session.id}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
};
