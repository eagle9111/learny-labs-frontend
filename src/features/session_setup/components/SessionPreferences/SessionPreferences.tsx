import React from 'react';
import { PriorKnowledgeLevel, TutorLanguage, TutorPersona } from '@/core/interfaces/session.interface';
import { SessionPreferencesProps } from '@/core/interfaces/session-ui.interface';
import { Select } from '@/core/shared/components/Select/Select';
import { InfoTooltip } from '@/core/shared/components/InfoTooltip/InfoTooltip';
import { Slider } from '@/core/shared/components/Slider/Slider';
import styles from './SessionPreferences.module.css';

export const SessionPreferences: React.FC<SessionPreferencesProps> = ({
  priorKnowledge,
  language,
  persona,
  maxTimeMinutes,
  setPriorKnowledge,
  setLanguage,
  setPersona,
  setMaxTimeMinutes,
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
          tooltip="Choose how the AI should behave. e.g. 'Socratic' will ask you questions to guide you, while 'Direct' will just give you the answers."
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

        <Slider
          label="Session Time (minutes)"
          tooltip="Set a time limit. Shorter sessions are better for quick reviews, longer sessions for deep dives."
          value={maxTimeMinutes}
          min={1}
          max={60}
          disabled={disabled}
          required
          onChange={setMaxTimeMinutes}
          unit="min"
        />
      </div>
    </>
  );
};
