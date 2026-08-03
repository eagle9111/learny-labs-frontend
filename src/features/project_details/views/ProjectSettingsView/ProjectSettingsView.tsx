'use client';
import React, { useState } from 'react';
import { Settings2, Pencil, Check, X, Trash2, User, Globe, Brain, Layers, Volume2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useConfirmDialogStore } from '@/core/store/confirmDialogStore';
import { useProjectDetailsStore } from '../../store/projectDetailsStore';
import { ProjectDetailsFormatterService } from '../../services/project_details_formatter.service';
import { TutorPersona, TutorLanguage, PriorKnowledgeLevel, TokenManagementLevel } from '@/core/interfaces/session.interface';
import { Select } from '@/core/shared/components/Select/Select';
import { InfoTooltip } from '@/core/shared/components/InfoTooltip/InfoTooltip';
import styles from '../ProjectViews.module.css';

const getVoiceOptionsForLanguage = (language: string) => {
  const langUpper = language.toUpperCase();
  switch (langUpper) {
    case 'ENGLISH':
      return [
        { value: 'MALE', label: 'Default Male (Journey)' },
        { value: 'FEMALE', label: 'Default Female (Journey)' },
        { value: 'en-US-Journey-D', label: 'Journey Male (Deep)' },
        { value: 'en-US-Journey-F', label: 'Journey Female' },
        { value: 'en-US-Journey-O', label: 'Journey Female (Warm)' },
        { value: 'en-US-Wavenet-I', label: 'Wavenet Male' },
        { value: 'en-US-Wavenet-J', label: 'Wavenet Male (Deep)' },
      ];
    case 'ARABIC':
      return [
        { value: 'MALE', label: 'Default Male' },
        { value: 'FEMALE', label: 'Default Female' },
        { value: 'ar-XA-Wavenet-B', label: 'Wavenet Male 1' },
        { value: 'ar-XA-Wavenet-C', label: 'Wavenet Male 2' },
        { value: 'ar-XA-Wavenet-A', label: 'Wavenet Female 1' },
        { value: 'ar-XA-Wavenet-D', label: 'Wavenet Female 2' },
      ];
    case 'SPANISH':
      return [
        { value: 'MALE', label: 'Default Male' },
        { value: 'FEMALE', label: 'Default Female' },
        { value: 'es-ES-Neural2-B', label: 'Neural2 Male' },
        { value: 'es-ES-Neural2-A', label: 'Neural2 Female 1' },
        { value: 'es-ES-Neural2-C', label: 'Neural2 Female 2' },
      ];
    case 'FRENCH':
      return [
        { value: 'MALE', label: 'Default Male' },
        { value: 'FEMALE', label: 'Default Female' },
        { value: 'fr-FR-Neural2-B', label: 'Neural2 Male 1' },
        { value: 'fr-FR-Neural2-D', label: 'Neural2 Male 2' },
        { value: 'fr-FR-Neural2-A', label: 'Neural2 Female 1' },
        { value: 'fr-FR-Neural2-C', label: 'Neural2 Female 2' },
      ];
    case 'GERMAN':
      return [
        { value: 'MALE', label: 'Default Male' },
        { value: 'FEMALE', label: 'Default Female' },
        { value: 'de-DE-Neural2-B', label: 'Neural2 Male' },
        { value: 'de-DE-Neural2-A', label: 'Neural2 Female' },
      ];
    default:
      return [
        { value: 'MALE', label: 'Default Male' },
        { value: 'FEMALE', label: 'Default Female' },
      ];
  }
};

export const ProjectSettingsView = () => {
  const router = useRouter();
  const [editingField, setEditingField] = useState<string | null>(null);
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
  
  const editedMaxTokens = useProjectDetailsStore(s => s.editedMaxTokens);
  const setEditedMaxTokens = useProjectDetailsStore(s => s.setEditedMaxTokens);
  const editedPingTimeout = useProjectDetailsStore(s => s.editedPingTimeout);
  const setEditedPingTimeout = useProjectDetailsStore(s => s.setEditedPingTimeout);
  const editedSessionTimeout = useProjectDetailsStore(s => s.editedSessionTimeout);
  const setEditedSessionTimeout = useProjectDetailsStore(s => s.setEditedSessionTimeout);
  
  const isSaving = useProjectDetailsStore(s => s.isSaving);

  const saveOverview = useProjectDetailsStore(s => s.saveOverview);
  const saveAnalyzer = useProjectDetailsStore(s => s.saveAnalyzer);
  const cancelOverviewEdit = useProjectDetailsStore(s => s.cancelOverviewEdit);
  const cancelAnalyzerEdit = useProjectDetailsStore(s => s.cancelAnalyzerEdit);

  const editedTutorVoice = useProjectDetailsStore(s => s.editedTutorVoice);
  const setEditedTutorVoice = useProjectDetailsStore(s => s.setEditedTutorVoice);

  // ---------- timeout validation ----------
  const PING_MIN = 30;  const PING_MAX = 300;
  const SESSION_MIN = 100; const SESSION_MAX = 900;

  const numPing = editedPingTimeout === '' || editedPingTimeout === null || editedPingTimeout === undefined ? NaN : Number(editedPingTimeout);
  const numSession = editedSessionTimeout === '' || editedSessionTimeout === null || editedSessionTimeout === undefined ? NaN : Number(editedSessionTimeout);

  const pingError = Number.isNaN(numPing) || numPing < PING_MIN || numPing > PING_MAX
    ? `Must be ${PING_MIN}–${PING_MAX}s`
    : !Number.isNaN(numSession) && numPing >= numSession
    ? `Must be less than session timeout (< ${numSession}s)` : null;
  const sessionError = Number.isNaN(numSession) || numSession < SESSION_MIN || numSession > SESSION_MAX
    ? `Must be ${SESSION_MIN}–${SESSION_MAX}s`
    : !Number.isNaN(numPing) && numSession <= numPing
    ? `Must be greater than ping timeout (> ${numPing}s)` : null;

  const handleStartEdit = (field: string) => {
    cancelOverviewEdit();
    cancelAnalyzerEdit();
    setEditingField(field);
  };

  const handleSaveOverview = async () => {
    if (editingField === 'ping_timeout' && pingError) return;
    if (editingField === 'session_timeout' && sessionError) return;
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
  
  const voiceOptions = getVoiceOptionsForLanguage(project.language);
  const getVoiceLabel = (val: string) => {
    const opt = voiceOptions.find(o => o.value === val);
    return opt ? opt.label : val;
  };

  const maxTokensOptions = [
    { value: TokenManagementLevel.SHORT, label: 'Short' },
    { value: TokenManagementLevel.MEDIUM, label: 'Medium' },
    { value: TokenManagementLevel.LONG, label: 'Long' },
  ];
  const getMaxTokensLabel = (val?: string) => {
    switch (val?.toLowerCase()) {
      case 'short': return 'Short';
      case 'long': return 'Long';
      default: return 'Medium';
    }
  };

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
                  {editingField === 'tutor_voice' ? (
                    <div className={styles.inlineEditRow}>
                      <div style={{ flex: 1 }}>
                        <Select 
                          options={voiceOptions}
                          value={editedTutorVoice}
                          onChange={(e) => setEditedTutorVoice(e.target.value)}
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
                      <span className={styles.metaListValue}>{getVoiceLabel(project.tutor_voice || 'MALE')}</span>
                      <button className={styles.metaEditIconBtn} onClick={() => setEditingField('tutor_voice')}>
                        <Pencil size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Token Management (Response Length) */}
              <div className={styles.metaListItem}>
                <div className={styles.metaListLabel}>
                  <Brain size={16} /> Response Length
                  <InfoTooltip content="Controls maximum generated tokens per AI answer: Short (Up to 100 tokens max), Medium (Up to 300 tokens max), or Long (Up to 600 tokens max)." />

                </div>
                <div className={styles.metaListValueArea}>
                  {editingField === 'max_tokens' ? (
                    <div className={styles.inlineEditRow}>
                      <div style={{ flex: 1 }}>
                        <Select 
                          options={maxTokensOptions}
                          value={editedMaxTokens}
                          onChange={(e) => setEditedMaxTokens(e.target.value as TokenManagementLevel)}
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
                      <span className={styles.metaListValue}>{getMaxTokensLabel(project.max_tokens_level)}</span>
                      <button className={styles.metaEditIconBtn} onClick={() => setEditingField('max_tokens')}>
                        <Pencil size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Ping Timeout */}
              <div className={styles.metaListItem}>
                <div className={styles.metaListLabel}>
                  <Globe size={16} /> Inactivity Ping Timeout (s)
                  <InfoTooltip content={`Seconds of inactivity before the AI checks in. Range: ${PING_MIN}–${PING_MAX}s.`} />
                </div>
                <div className={styles.metaListValueArea}>
                  {editingField === 'ping_timeout' ? (
                    <div className={styles.inlineEditRow}>
                      <div style={{ flex: 1 }}>
                        <input 
                          type="number"
                          value={editedPingTimeout}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEditedPingTimeout(val === '' ? '' : parseInt(val, 10));
                          }}
                          className={styles.inputField}
                          min={PING_MIN}
                          max={PING_MAX}
                          style={pingError ? { borderColor: 'var(--color-error)' } : undefined}
                        />
                        {pingError && <span style={{ color: 'var(--color-error)', fontSize: '0.72rem', marginTop: 2, display: 'block' }}>{pingError}</span>}
                      </div>
                      <button className={styles.inlineSaveBtn} onClick={handleSaveOverview} disabled={isSaving || !!pingError}>
                        <Check size={16} />
                      </button>
                      <button className={styles.inlineCancelBtn} onClick={cancelEdit} disabled={isSaving}>
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className={styles.metaListValue}>{Math.max(30, project.ping_timeout_seconds ?? 30)}s</span>
                      <button className={styles.metaEditIconBtn} onClick={() => handleStartEdit('ping_timeout')}>
                        <Pencil size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Session Auto-close Timeout */}
              <div className={styles.metaListItem}>
                <div className={styles.metaListLabel}>
                  <Globe size={16} /> Session Auto-close Timeout (s)
                  <InfoTooltip content={`Total idle seconds before session closes. Range: ${SESSION_MIN}–${SESSION_MAX}s (must be at least 3× ping timeout).`} />
                </div>
                <div className={styles.metaListValueArea}>
                  {editingField === 'session_timeout' ? (
                    <div className={styles.inlineEditRow}>
                      <div style={{ flex: 1 }}>
                        <input 
                          type="number"
                          value={editedSessionTimeout}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEditedSessionTimeout(val === '' ? '' : parseInt(val, 10));
                          }}
                          className={styles.inputField}
                          min={SESSION_MIN}
                          max={SESSION_MAX}
                          style={sessionError ? { borderColor: 'var(--color-error)' } : undefined}
                        />
                        {sessionError && <span style={{ color: 'var(--color-error)', fontSize: '0.72rem', marginTop: 2, display: 'block' }}>{sessionError}</span>}
                      </div>
                      <button className={styles.inlineSaveBtn} onClick={handleSaveOverview} disabled={isSaving || !!sessionError}>
                        <Check size={16} />
                      </button>
                      <button className={styles.inlineCancelBtn} onClick={cancelEdit} disabled={isSaving}>
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className={styles.metaListValue}>{Math.max(100, project.session_timeout_seconds ?? 100)}s</span>
                      <button className={styles.metaEditIconBtn} onClick={() => handleStartEdit('session_timeout')}>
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
