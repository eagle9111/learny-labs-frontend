'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, Check, X, User, Globe, Play, Brain, Layers, Loader2, Plus, Files, Settings2 } from 'lucide-react';
import { Project, Session, TutorLanguage, TutorPersona, PriorKnowledgeLevel } from '@/core/interfaces/session.interface';
import { SessionFileDropzone } from '@/features/session_setup/components/SessionFileDropzone/SessionFileDropzone';
import { Navbar } from '@/core/shared/components/Navbar/Navbar';
import { useProjectDetails } from '../../hooks/useProjectDetails';
import { Select } from '@/core/shared/components/Select/Select';
import { Slider } from '@/core/shared/components/Slider/Slider';
import { InfoTooltip } from '@/core/shared/components/InfoTooltip/InfoTooltip';
import styles from './ProjectDetailsScreen.module.css';

interface ProjectDetailsScreenProps {
  project: Project;
  onUpdate?: (updated: Project) => void;
}

export const ProjectDetailsScreen: React.FC<ProjectDetailsScreenProps> = ({ project, onUpdate }) => {
  const router = useRouter();
  const { state, actions } = useProjectDetails(project, onUpdate);

  return (
    <div className={styles.container}>
      <Navbar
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
              <Play size={20} /> <span className={styles.startLearningText}>New Session</span>
            </button>
          </div>
        }
      />

      <div className={styles.scrollArea}>
        <div className={styles.contentWrapper}>
          


          {/* Unified Project configuration card */}
          <div className={styles.unifiedCard}>
            <div className={styles.unifiedCardHeader}>
              <div className={styles.titleSection}>
                <Settings2 size={20} className={styles.iconPrimary} />
                <h2 className={styles.cardTitle}>Project Configuration & Scope</h2>
              </div>
              
              <div className={styles.editActionsContainer}>
                {state.isEditingOverview || state.isEditingAnalyzer ? (
                  <div className={styles.overviewActionRow}>
                    <button className={styles.overviewSaveBtn} onClick={async () => {
                      if (state.isEditingOverview) await actions.saveSessionOverview();
                      if (state.isEditingAnalyzer) await actions.saveAnalyzerDetails();
                    }} disabled={state.isSaving}>
                      <Check size={16} /> Save All
                    </button>
                    <button className={styles.overviewCancelBtn} onClick={() => {
                      actions.cancelOverviewEdit();
                      actions.cancelAnalyzerEdit();
                    }} disabled={state.isSaving}>
                      <X size={16} /> Cancel
                    </button>
                  </div>
                ) : (
                  <button className={styles.editOverviewBtn} onClick={() => {
                    actions.setIsEditingOverview(true);
                    actions.setIsEditingAnalyzer(true);
                  }}>
                    <Pencil size={14} /> Edit Configuration
                  </button>
                )}
              </div>
            </div>
            
            <div className={styles.unifiedGrid}>
              {/* Tutor Persona */}
              <div className={styles.unifiedMetaItem}>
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
                  <span className={styles.metaValue}>{project.tutor_persona}</span>
                )}
              </div>

              {/* Language */}
              <div className={styles.unifiedMetaItem}>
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
                  <span className={styles.metaValue}>{project.language}</span>
                )}
              </div>

              {/* Prior Knowledge */}
              <div className={styles.unifiedMetaItem}>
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
                  <span className={styles.metaValue}>{project.prior_knowledge}</span>
                )}
              </div>

              {/* Subject */}
              <div className={styles.unifiedMetaItem}>
                <span className={styles.metaLabel}>
                  <Layers size={14} /> Subject
                  <InfoTooltip content="The primary academic subject of the project." />
                </span>
                {state.isEditingAnalyzer ? (
                  <input 
                    type="text"
                    value={state.editedSubject}
                    onChange={(e) => actions.setEditedSubject(e.target.value)}
                    className={styles.inputField}
                    placeholder="e.g. Mathematics"
                  />
                ) : (
                  <span className={styles.metaValue}>{project.subject || 'Not yet determined'}</span>
                )}
              </div>

              {/* Grade Level */}
              <div className={styles.unifiedMetaItem}>
                <span className={styles.metaLabel}>
                  <Layers size={14} /> Grade Level
                  <InfoTooltip content="The target academic difficulty and study tier." />
                </span>
                {state.isEditingAnalyzer ? (
                  <Select 
                    options={[{ value: '', label: 'Select grade level...' }, ...state.gradeLevelOptions]}
                    value={state.editedGradeLevel}
                    onChange={(e) => actions.setEditedGradeLevel(e.target.value)}
                    className={styles.selectField}
                  />
                ) : (
                  <span className={styles.metaValue}>{project.grade_level || 'Not yet determined'}</span>
                )}
              </div>

              {/* Curriculum */}
              <div className={styles.unifiedMetaItem}>
                <span className={styles.metaLabel}>
                  <Layers size={14} /> Curriculum
                  <InfoTooltip content="The regional standards applied." />
                </span>
                {state.isEditingAnalyzer ? (
                  <Select 
                    options={[{ value: '', label: 'Select curriculum...' }, ...state.curriculumOptions]}
                    value={state.editedCurriculum}
                    onChange={(e) => actions.setEditedCurriculum(e.target.value)}
                    className={styles.selectField}
                  />
                ) : (
                  <span className={styles.metaValue}>{project.curriculum || 'Not yet determined'}</span>
                )}
              </div>


            </div>
          </div>
          
          {/* Sessions List Section */}
          <div className={styles.sessionsSection}>
            <div className={styles.cardHeaderFlex}>
              <h2 className={styles.cardTitle}>Tutoring Chat Sessions ({project.sessions?.length || 0} / 10)</h2>
              <button 
                className={styles.createSessionBtn}
                onClick={() => {
                  actions.setNewSessionName(`Session ${(project.sessions?.length || 0) + 1}`);
                  actions.setNewSessionTime(15);
                  actions.setIsNewSessionModalOpen(true);
                }}
                disabled={(project.sessions?.length || 0) >= 10}
                title={(project.sessions?.length || 0) >= 10 ? "Project session limit reached (max 10 sessions)" : "Create a new tutoring chat session"}
              >
                <Plus size={16} /> <span>Create Session</span>
              </button>
            </div>
            
            {!project.sessions || project.sessions.length === 0 ? (
              <div className={styles.emptySessionsState}>
                <Layers size={48} className={styles.emptyStateIcon} />
                <p className={styles.emptyStateText}>No active chat sessions inside this project yet.</p>
                <button 
                  onClick={() => {
                    actions.setNewSessionName(`Session 1`);
                    actions.setNewSessionTime(15);
                    actions.setIsNewSessionModalOpen(true);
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
                    <div 
                      key={s.id} 
                      className={styles.sessionRow}
                    >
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
                            style={{ 
                              width: `${percentConsumed}%`
                            }}
                            data-done={isDone}
                          />
                        </div>
                      </div>

                      <div className={styles.sessionRowRight}>
                        <span className={`${styles.statusBadge} ${isDone ? styles.statusCompleted : styles.statusActive}`}>
                          {isDone ? 'Completed' : 'Active'}
                        </span>
                        <button 
                          className={styles.joinBtn}
                          onClick={() => router.push(`/classroom/${s.id}`)}
                        >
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

      {/* Collapsible Sidebar Drawer */}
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

      {/* New Session Custom Modal Dialog */}
      {state.isNewSessionModalOpen && (
        <div className={styles.modalOverlay} onClick={() => actions.setIsNewSessionModalOpen(false)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>Create Session</h3>
              <button onClick={() => actions.setIsNewSessionModalOpen(false)} className={styles.closeBtn}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={(e) => actions.handleCreateSession(e, router.push)} className={styles.modalBody}>
              <div className={styles.modalFormGroup}>
                <label className={styles.statLabel}>Session Name</label>
                <input 
                  type="text"
                  className={styles.modalInput}
                  value={state.newSessionName}
                  onChange={(e) => actions.setNewSessionName(e.target.value)}
                  placeholder="e.g. Session 1"
                  required
                  autoFocus
                />
              </div>
              
              <div className={styles.modalFormGroupGap8}>
                <label className={styles.statLabel}>
                  Session Learning Goal <span className={styles.requiredStar}>*</span>
                </label>
                <textarea 
                  className={styles.modalInput}
                  rows={3}
                  value={state.newSessionGoal}
                  onChange={(e) => actions.setNewSessionGoal(e.target.value)}
                  placeholder="What is the general learning goal for this session? (e.g. Master chain rule)"
                  required
                />
              </div>


              <div className={styles.modalFormGroupGap8}>
                <Slider 
                  label="Session Duration"
                  tooltip="Specify the maximum time limit for this session (minutes)"
                  value={state.newSessionTime}
                  min={5}
                  max={60}
                  step={5}
                  onChange={(val) => actions.setNewSessionTime(val)}
                  unit="min"
                />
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
                  className={`${styles.modalButton} ${styles.modalButtonPrimary} ${styles.modalBtnIcon}`}
                  disabled={state.isCreatingSession}
                >
                  {state.isCreatingSession ? (
                    <>
                      <Loader2 className="animate-spin" size={16} />
                      Creating...
                    </>
                  ) : (
                    'Create Session'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
