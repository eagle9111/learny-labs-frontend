'use client';

import React from 'react';
import { Settings2, Pencil, Check, X, Trash2, User, Globe, Brain, Layers } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useProjectDetailsContext } from '../../context/ProjectDetailsContext';
import { useProjectSettings } from '../../hooks/useProjectSettings';
import { TutorPersona, TutorLanguage, PriorKnowledgeLevel } from '@/core/interfaces/session.interface';
import { Select } from '@/core/shared/components/Select/Select';
import { InfoTooltip } from '@/core/shared/components/InfoTooltip/InfoTooltip';
import styles from '../ProjectViews.module.css';

export const ProjectSettingsView = () => {
  const router = useRouter();
  const { project, state, actions } = useProjectDetailsContext();
  const { 
    editingField, 
    setEditingField, 
    handleSaveOverview, 
    handleSaveAnalyzer, 
    cancelEdit 
  } = useProjectSettings();

  return (
    <div className={styles.tabContent}>
      <div className={styles.pageContainer}>
        
        {/* Project Configuration Section */}
        <div className={styles.sidebarCard} style={{ marginBottom: '2rem' }}>
          <div className={styles.sidebarCardHeader}>
            <Settings2 size={16} />
            <h3>Project Configuration</h3>
          </div>
          
          <div className={styles.sidebarCardBody}>
            {/* Editable Metadata List */}
            <div className={styles.metadataList}>
              {/* Tutor Persona */}
              <div className={styles.metaListItem}>
                <div className={styles.metaListLabel}>
                  <User size={16} /> Tutor Persona
                  <InfoTooltip content="The personality and teaching behavior of the AI tutor." />
                </div>
                <div className={styles.metaListValueArea}>
                  {editingField === 'tutor_persona' ? (
                    <div className={styles.inlineEditRow}>
                      <div style={{ flex: 1 }}>
                        <Select 
                          options={state.tutorPersonaOptions}
                          value={state.editedTutorPersona}
                          onChange={(e) => actions.setEditedTutorPersona(e.target.value as TutorPersona)}
                        />
                      </div>
                      <button className={styles.inlineSaveBtn} onClick={handleSaveOverview} disabled={state.isSaving}>
                        <Check size={16} />
                      </button>
                      <button className={styles.inlineCancelBtn} onClick={cancelEdit} disabled={state.isSaving}>
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className={styles.metaListValue}>{project.tutor_persona}</span>
                      <button className={styles.metaEditIconBtn} onClick={() => setEditingField('tutor_persona')}>
                        <Pencil size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Language */}
              <div className={styles.metaListItem}>
                <div className={styles.metaListLabel}>
                  <Globe size={16} /> Language
                  <InfoTooltip content="The primary communication language used by the AI tutor." />
                </div>
                <div className={styles.metaListValueArea}>
                  {editingField === 'language' ? (
                    <div className={styles.inlineEditRow}>
                      <div style={{ flex: 1 }}>
                        <Select 
                          options={state.tutorLanguageOptions}
                          value={state.editedLanguage}
                          onChange={(e) => actions.setEditedLanguage(e.target.value as TutorLanguage)}
                        />
                      </div>
                      <button className={styles.inlineSaveBtn} onClick={handleSaveOverview} disabled={state.isSaving}>
                        <Check size={16} />
                      </button>
                      <button className={styles.inlineCancelBtn} onClick={cancelEdit} disabled={state.isSaving}>
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className={styles.metaListValue}>{project.language}</span>
                      <button className={styles.metaEditIconBtn} onClick={() => setEditingField('language')}>
                        <Pencil size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Prior Knowledge */}
              <div className={styles.metaListItem}>
                <div className={styles.metaListLabel}>
                  <Brain size={16} /> Prior Knowledge
                  <InfoTooltip content="Your initial familiarity with the subject to calibrate instructions." />
                </div>
                <div className={styles.metaListValueArea}>
                  {editingField === 'prior_knowledge' ? (
                    <div className={styles.inlineEditRow}>
                      <div style={{ flex: 1 }}>
                        <Select 
                          options={state.priorKnowledgeOptions}
                          value={state.editedPriorKnowledge}
                          onChange={(e) => actions.setEditedPriorKnowledge(e.target.value as PriorKnowledgeLevel)}
                        />
                      </div>
                      <button className={styles.inlineSaveBtn} onClick={handleSaveOverview} disabled={state.isSaving}>
                        <Check size={16} />
                      </button>
                      <button className={styles.inlineCancelBtn} onClick={cancelEdit} disabled={state.isSaving}>
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className={styles.metaListValue}>{project.prior_knowledge}</span>
                      <button className={styles.metaEditIconBtn} onClick={() => setEditingField('prior_knowledge')}>
                        <Pencil size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Subject */}
              <div className={styles.metaListItem}>
                <div className={styles.metaListLabel}>
                  <Layers size={16} /> Subject
                  <InfoTooltip content="The primary academic subject of the project." />
                </div>
                <div className={styles.metaListValueArea}>
                  {editingField === 'subject' ? (
                    <div className={styles.inlineEditRow}>
                      <div style={{ flex: 1 }}>
                        <input 
                          type="text"
                          value={state.editedSubject}
                          onChange={(e) => actions.setEditedSubject(e.target.value)}
                          className={styles.inputField}
                          placeholder="e.g. Mathematics"
                        />
                      </div>
                      <button className={styles.inlineSaveBtn} onClick={handleSaveAnalyzer} disabled={state.isSaving}>
                        <Check size={16} />
                      </button>
                      <button className={styles.inlineCancelBtn} onClick={cancelEdit} disabled={state.isSaving}>
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className={styles.metaListValue}>{project.subject || 'Not yet determined'}</span>
                      <button className={styles.metaEditIconBtn} onClick={() => setEditingField('subject')}>
                        <Pencil size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Grade Level */}
              <div className={styles.metaListItem}>
                <div className={styles.metaListLabel}>
                  <Layers size={16} /> Grade Level
                  <InfoTooltip content="The target academic difficulty and study tier." />
                </div>
                <div className={styles.metaListValueArea}>
                  {editingField === 'grade_level' ? (
                    <div className={styles.inlineEditRow}>
                      <div style={{ flex: 1 }}>
                        <Select 
                          options={[{ value: '', label: 'Select grade level...' }, ...state.gradeLevelOptions]}
                          value={state.editedGradeLevel}
                          onChange={(e) => actions.setEditedGradeLevel(e.target.value)}
                        />
                      </div>
                      <button className={styles.inlineSaveBtn} onClick={handleSaveAnalyzer} disabled={state.isSaving}>
                        <Check size={16} />
                      </button>
                      <button className={styles.inlineCancelBtn} onClick={cancelEdit} disabled={state.isSaving}>
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className={styles.metaListValue}>{project.grade_level || 'Not yet determined'}</span>
                      <button className={styles.metaEditIconBtn} onClick={() => setEditingField('grade_level')}>
                        <Pencil size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Curriculum */}
              <div className={styles.metaListItem}>
                <div className={styles.metaListLabel}>
                  <Layers size={16} /> Curriculum
                  <InfoTooltip content="The regional standards applied." />
                </div>
                <div className={styles.metaListValueArea}>
                  {editingField === 'curriculum' ? (
                    <div className={styles.inlineEditRow}>
                      <div style={{ flex: 1 }}>
                        <Select 
                          options={[{ value: '', label: 'Select curriculum...' }, ...state.curriculumOptions]}
                          value={state.editedCurriculum}
                          onChange={(e) => actions.setEditedCurriculum(e.target.value)}
                        />
                      </div>
                      <button className={styles.inlineSaveBtn} onClick={handleSaveAnalyzer} disabled={state.isSaving}>
                        <Check size={16} />
                      </button>
                      <button className={styles.inlineCancelBtn} onClick={cancelEdit} disabled={state.isSaving}>
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className={styles.metaListValue}>{project.curriculum || 'Not yet determined'}</span>
                      <button className={styles.metaEditIconBtn} onClick={() => setEditingField('curriculum')}>
                        <Pencil size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>

        <div className={styles.sidebarCard}>
          <div className={styles.sidebarCardHeader}>
            <Trash2 size={16} color="var(--color-error)" />
            <h3 style={{ color: 'var(--color-error)' }}>Danger Zone</h3>
          </div>
          <div className={styles.sidebarCardBody}>
            <div className={styles.dangerZone} style={{ border: 'none', padding: 0, marginTop: 0 }}>
              <p className={styles.dangerDesc}>Permanently delete this project and all its settings. You must delete all active tutoring sessions before you can delete the project itself.</p>
              <button className={styles.deleteProjectSidebarBtn} onClick={() => actions.handleDeleteProject(router.push)}>
                <Trash2 size={14} /> Delete Project
              </button>
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
};
