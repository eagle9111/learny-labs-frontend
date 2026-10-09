import React from 'react';
import { PriorKnowledgeLevel, TutorLanguage, TutorPersona } from '@/core/interfaces/session.interface';
import { SessionPreferencesProps } from '@/core/interfaces/session-ui.interface';
import { Select } from '@/core/shared/components/Select/Select';
import { InfoTooltip } from '@/core/shared/components/InfoTooltip/InfoTooltip';
import styles from './SessionPreferences.module.css';

export const SessionPreferences: React.FC<SessionPreferencesProps> = ({
  priorKnowledge,
  language,
  persona,
  subject,
  gradeLevel,
  curriculum,
  learningObjectives,
  setPriorKnowledge,
  setLanguage,
  setPersona,
  setSubject,
  setGradeLevel,
  setCurriculum,
  setLearningObjectives,
  options,
  disabled,
}) => {
  return (
    <>
      <div className={styles.row}>
        <Select
          label="Prior Knowledge"
          tooltip="How familiar are you with this topic? This helps the AI adjust its explanations."
          value={priorKnowledge}
          disabled={disabled}
          required
          onChange={(e) => setPriorKnowledge(e.target.value as PriorKnowledgeLevel)}
          options={options?.prior_knowledge.map(v => typeof v === 'string' ? { value: v, label: v.charAt(0).toUpperCase() + v.slice(1) } : { value: v.value, label: v.label }) || []}
        />

        <Select
          label="Tutor Persona"
          tooltip="Choose how the AI should behave. e.g. 'Socratic' will ask you questions to guide you, while 'Encouraging' will be supportive and warm."
          value={persona}
          disabled={disabled}
          required
          onChange={(e) => setPersona(e.target.value as TutorPersona)}
          options={options?.personas.map(v => typeof v === 'string' ? { value: v, label: v.charAt(0).toUpperCase() + v.slice(1) } : { value: v.value, label: v.label }) || []}
        />
      </div>

      <div className={styles.row}>
        <Select
          label="Language"
          tooltip="The primary language the AI tutor should speak."
          value={language}
          disabled={disabled}
          required
          onChange={(e) => setLanguage(e.target.value as TutorLanguage)}
          options={options?.languages.map(v => typeof v === 'string' ? { value: v, label: v.charAt(0).toUpperCase() + v.slice(1) } : { value: v.value, label: v.label }) || []}
        />

        <Select
          label="Subject"
          tooltip="Select the academic subject of the study material."
          value={subject}
          disabled={disabled}
          required
          onChange={(e) => setSubject(e.target.value)}
          options={options?.subjects?.map(v => typeof v === 'string' ? { value: v, label: v } : { value: v.value, label: v.label }) || []}
        />
      </div>

      <div className={styles.row}>
        <Select
          label="Grade Level"
          tooltip="Select your target academic grade level."
          value={gradeLevel}
          disabled={disabled}
          required
          onChange={(e) => setGradeLevel(e.target.value)}
          options={options?.grade_levels?.map(v => typeof v === 'string' ? { value: v, label: v } : { value: v.value, label: v.label }) || []}
        />

        <Select
          label="Curriculum"
          tooltip="Select your curriculum framework."
          value={curriculum}
          disabled={disabled}
          required
          onChange={(e) => setCurriculum(e.target.value)}
          options={options?.curriculums
            ?.filter((v) => {
              const code = (typeof v === 'string' ? v : v.value || v.code || '').toLowerCase();
              const label = (typeof v === 'string' ? v : v.label || '').toLowerCase();
              return code !== 'il' && code !== 'isr' && !label.includes('israel');
            })
            ?.map(v => typeof v === 'string' ? { value: v, label: v } : { value: v.value, label: v.label }) || []}
        />
      </div>

      <div className={styles.formGroup} style={{ marginTop: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <label className={styles.label} style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text-primary, #111827)' }}>Target Learning Objectives</label>
          <InfoTooltip content="List target learning objectives or specific subtopics (e.g. 'Conversational Spanish verbs, French Revolution causes, or Microeconomics elasticity')" />
        </div>
        <textarea
          style={{
            width: '100%',
            minHeight: '80px',
            backgroundColor: 'var(--color-surface-elevated, #ffffff)',
            border: '1.5px solid var(--color-border-subtle, #cbd5e1)',
            borderRadius: '8px',
            color: 'var(--color-text-primary, #111827)',
            padding: '12px',
            fontSize: '14px',
            outline: 'none'
          }}
          value={learningObjectives}
          onChange={(e) => setLearningObjectives(e.target.value)}
          placeholder="e.g. Master verb tenses, core historical timelines, or fundamental concepts."
          disabled={disabled}
        />
      </div>
    </>
  );
};
