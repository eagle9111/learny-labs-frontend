'use client';
import React from 'react';
import { Settings2, Pencil, Check, X, Trash2, User, Globe, Brain, Layers, Volume2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useConfirmDialogStore } from '@/core/store/confirmDialogStore';
import { useProjectDetailsStore } from '../../store/projectDetailsStore';
import { ProjectDetailsFormatterService } from '../../services/project_details_formatter.service';
import { TutorPersona, TutorLanguage, PriorKnowledgeLevel } from '@/core/interfaces/session.interface';
import { Select } from '@/core/shared/components/Select/Select';
import { InfoTooltip } from '@/core/shared/components/InfoTooltip/InfoTooltip';
import styles from '../ProjectViews.module.css';

export const ProjectSettingsView = () => {
  const router = useRouter();
  const confirm = useConfirmDialogStore(s => s.confirm);
  const deleteProject = useProjectDetailsStore(s => s.deleteProject);
  
  const project = useProjectDetailsStore(s => s.project);
  const sessionOptions = useProjectDetailsStore(s => s.sessionOptions);
  const analyzerOptions = useProjectDetailsStore(s => s.analyzerOptions);
  
  const editedTutorPersona = useProjectDetailsStore(s => s.editedTutorPersona);
  const setEditedTutorPersona = useProjectDetailsStore(s => s.setEditedTutorPersona);
  const editedLanguage = useProjectDetailsStore(s => s.editedLanguage);
  const setEditedLanguage = useProjectDetailsStore(s => s.setEditedLanguage);
  const editedPriorKnowledge = useProjectDetailsStore(s => s.editedPriorKnowledge);
  const setEditedPriorKnowledge = useProjectDetailsStore(s => s.setEditedPriorKnowledge);
  
  const editedSubject = useProjectDetailsStore(s => s.editedSubject);
  const setEditedSubject = useProjectDetailsStore(s => s.setEditedSubject);
  const editedGradeLevel = useProjectDetailsStore(s => s.editedGradeLevel);
  const setEditedGradeLevel = useProjectDetailsStore(s => s.setEditedGradeLevel);
  const editedCurriculum = useProjectDetailsStore(s => s.editedCurriculum);
  const setEditedCurriculum = useProjectDetailsStore(s => s.setEditedCurriculum);
  
  const isSaving = useProjectDetailsStore(s => s.isSaving);

  const saveOverview = useProjectDetailsStore(s => s.saveOverview);
  const saveAnalyzer = useProjectDetailsStore(s => s.saveAnalyzer);
  const cancelOverviewEdit = useProjectDetailsStore(s => s.cancelOverviewEdit);
  const cancelAnalyzerEdit = useProjectDetailsStore(s => s.cancelAnalyzerEdit);

  const [editingField, setEditingField] = React.useState<string | null>(null);
  const [tutorVoice, setTutorVoice] = React.useState('MALE');

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedVoice = localStorage.getItem('tutor_voice_preference');
      if (savedVoice) {
        setTutorVoice(savedVoice);
      }
    }
  }, []);

  const handleVoiceChange = (e: { target: { value: string } }) => {
    const newVoice = e.target.value;
    setTutorVoice(newVoice);
    if (typeof window !== 'undefined') {
      localStorage.setItem('tutor_voice_preference', newVoice);
    }
  };

  const handleSaveOverview = async () => {
    await saveOverview();
    setEditingField(null);
  };

  const handleSaveAnalyzer = async () => {
    await saveAnalyzer();
    setEditingField(null);
  };

  const cancelEdit = () => {
    cancelOverviewEdit();
    cancelAnalyzerEdit();
    setEditingField(null);
  };

  if (!project) return null;

  const tutorPersonaOptions = ProjectDetailsFormatterService.getTutorPersonaOptions(sessionOptions);
  const tutorLanguageOptions = ProjectDetailsFormatterService.getTutorLanguageOptions(sessionOptions);
  const priorKnowledgeOptions = ProjectDetailsFormatterService.getPriorKnowledgeOptions(sessionOptions);
  
  const gradeLevelOptions = analyzerOptions?.grade_levels || [];
  const curriculumOptions = ProjectDetailsFormatterService.formatCurriculumOptions(analyzerOptions);

  const handleDeleteProject = async () => {
    const isConfirmed = await confirm({
      title: "Delete Project",
      message: "Are you sure you want to completely delete this project and all its settings?",
      confirmText: "Delete Project",
      cancelText: "Keep Project",
      isDestructive: true,
      requiredInputText: "DELETE"
    });
    
    if (isConfirmed) {
      try {
        await deleteProject();
        router.push('/');
      } catch (err) {
        // API interceptor handles errors
      }
    }
  };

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
                          options={tutorPersonaOptions}
                          value={editedTutorPersona}
                          onChange={(e) => setEditedTutorPersona(e.target.value as TutorPersona)}
                        />
                      </div>
                      <button className={styles.inlineSaveBtn} onClick={handleSaveOverview} disabled={isSaving}>
                        <Check size={16} />
                      </button>
                      <button className={styles.inlineCancelBtn} onClick={cancelEdit} disabled={isSaving}>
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
                          options={tutorLanguageOptions}
                          value={editedLanguage}
                          onChange={(e) => setEditedLanguage(e.target.value as TutorLanguage)}
                        />
                      </div>
                      <button className={styles.inlineSaveBtn} onClick={handleSaveOverview} disabled={isSaving}>
                        <Check size={16} />
                      </button>
                      <button className={styles.inlineCancelBtn} onClick={cancelEdit} disabled={isSaving}>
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
                          options={priorKnowledgeOptions}
                          value={editedPriorKnowledge}
                          onChange={(e) => setEditedPriorKnowledge(e.target.value as PriorKnowledgeLevel)}
                        />
                      </div>
                      <button className={styles.inlineSaveBtn} onClick={handleSaveOverview} disabled={isSaving}>
                        <Check size={16} />
                      </button>
                      <button className={styles.inlineCancelBtn} onClick={cancelEdit} disabled={isSaving}>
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
                          value={editedSubject}
                          onChange={(e) => setEditedSubject(e.target.value)}
                          className={styles.inputField}
                          placeholder="e.g. Mathematics"
                        />
                      </div>
                      <button className={styles.inlineSaveBtn} onClick={handleSaveAnalyzer} disabled={isSaving}>
                        <Check size={16} />
                      </button>
                      <button className={styles.inlineCancelBtn} onClick={cancelEdit} disabled={isSaving}>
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
                          options={[{ value: '', label: 'Select grade level...' }, ...gradeLevelOptions]}
                          value={editedGradeLevel}
                          onChange={(e) => setEditedGradeLevel(e.target.value)}
                        />
                      </div>
                      <button className={styles.inlineSaveBtn} onClick={handleSaveAnalyzer} disabled={isSaving}>
                        <Check size={16} />
                      </button>
                      <button className={styles.inlineCancelBtn} onClick={cancelEdit} disabled={isSaving}>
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
                          options={[{ value: '', label: 'Select curriculum...' }, ...curriculumOptions]}
                          value={editedCurriculum}
                          onChange={(e) => setEditedCurriculum(e.target.value)}
                        />
                      </div>
                      <button className={styles.inlineSaveBtn} onClick={handleSaveAnalyzer} disabled={isSaving}>
                        <Check size={16} />
                      </button>
                      <button className={styles.inlineCancelBtn} onClick={cancelEdit} disabled={isSaving}>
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

        <div className={styles.sidebarCard} style={{ marginBottom: '2rem' }}>
          <div className={styles.sidebarCardHeader}>
            <Volume2 size={16} />
            <h3>Personalization</h3>
          </div>
          <div className={styles.sidebarCardBody}>
            <div className={styles.metadataList}>
              <div className={styles.metaListItem}>
                <div className={styles.metaListLabel}>
                  <Volume2 size={16} /> Tutor Voice
                  <InfoTooltip content="Select the voice used by the AI tutor." />
                </div>
                <div className={styles.metaListValueArea}>
                  <div style={{ flex: 1 }}>
                    <Select 
                      options={[
                        { value: 'MALE', label: 'Male' },
                        { value: 'FEMALE', label: 'Female' }
                      ]}
                      value={tutorVoice}
                      onChange={handleVoiceChange}
                    />
                  </div>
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
              <button className={styles.deleteProjectSidebarBtn} onClick={handleDeleteProject}>
                <Trash2 size={14} /> Delete Project
              </button>
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
};
