'use client';

import React from 'react';
import {
  Settings2,
  FolderKanban,
  User,
  Globe,
  Brain,
  Layers,
} from 'lucide-react';
import { useProjectDetailsStore } from '../../../store/projectDetailsStore';
import { ProjectDetailsFormatterService } from '../../../services/project_details_formatter.service';
import {
  TutorPersona,
  TutorLanguage,
  PriorKnowledgeLevel,
} from '@/core/interfaces/session.interface';
import { Select } from '@/core/shared/components/Select/Select';
import { InfoTooltip } from '@/core/shared/components/InfoTooltip/InfoTooltip';
import styles from '../../ProjectViews.module.css';

interface ProjectConfigurationSectionProps {
  editingField: string | null;
  handleStartEdit: (field: string) => void;
  handleSaveOverview: () => void;
  handleSaveAnalyzer: () => void;
  cancelEdit: () => void;
}

export const ProjectConfigurationSection: React.FC<
  ProjectConfigurationSectionProps
> = ({ handleSaveOverview, handleSaveAnalyzer }) => {
  const project = useProjectDetailsStore((s) => s.project);
  const sessionOptions = useProjectDetailsStore((s) => s.sessionOptions);
  const analyzerOptions = useProjectDetailsStore((s) => s.analyzerOptions);
  const isSaving = useProjectDetailsStore((s) => s.isSaving);

  const editedTitle = useProjectDetailsStore((s) => s.editedTitle);
  const setEditedTitle = useProjectDetailsStore((s) => s.setEditedTitle);
  const saveTitle = useProjectDetailsStore((s) => s.saveTitle);

  const editedTutorPersona = useProjectDetailsStore(
    (s) => s.editedTutorPersona
  );
  const setEditedTutorPersona = useProjectDetailsStore(
    (s) => s.setEditedTutorPersona
  );

  const editedLanguage = useProjectDetailsStore((s) => s.editedLanguage);
  const setEditedLanguage = useProjectDetailsStore((s) => s.setEditedLanguage);

  const editedPriorKnowledge = useProjectDetailsStore(
    (s) => s.editedPriorKnowledge
  );
  const setEditedPriorKnowledge = useProjectDetailsStore(
    (s) => s.setEditedPriorKnowledge
  );

  const editedSubject = useProjectDetailsStore((s) => s.editedSubject);
  const setEditedSubject = useProjectDetailsStore((s) => s.setEditedSubject);

  const editedGradeLevel = useProjectDetailsStore((s) => s.editedGradeLevel);
  const setEditedGradeLevel = useProjectDetailsStore(
    (s) => s.setEditedGradeLevel
  );

  const editedCurriculum = useProjectDetailsStore((s) => s.editedCurriculum);
  const setEditedCurriculum = useProjectDetailsStore(
    (s) => s.setEditedCurriculum
  );

  if (!project) return null;

  const tutorPersonaOptions =
    ProjectDetailsFormatterService.getTutorPersonaOptions(sessionOptions);
  const tutorLanguageOptions =
    ProjectDetailsFormatterService.getTutorLanguageOptions(sessionOptions);
  const priorKnowledgeOptions =
    ProjectDetailsFormatterService.getPriorKnowledgeOptions(sessionOptions);
  const gradeLevelOptions = analyzerOptions?.grade_levels || [];
  const curriculumOptions =
    ProjectDetailsFormatterService.formatCurriculumOptions(analyzerOptions);

  return (
    <div className={`${styles.sidebarCard} ${styles.configSectionCard}`}>
      <div className={styles.sidebarCardHeader}>
        <div className={styles.sidebarCardHeaderTitleGroup}>
          <Settings2 size={16} />
          <h3>Project Configuration</h3>
        </div>
      </div>

      <div className={styles.sidebarCardBody}>
        <div className={styles.metadataList}>
          {/* Project Name */}
          <div className={styles.metaListItem}>
            <div className={styles.metaListLabel}>
              <FolderKanban size={16} /> Project Name
              <InfoTooltip content="The name and title of this workspace project." />
            </div>
            <div className={styles.metaListValueArea}>
              <div className={styles.inlineEditRow}>
                <div className={styles.inputWrapper}>
                  <input
                    type="text"
                    value={editedTitle}
                    onChange={(e) => setEditedTitle(e.target.value)}
                    onBlur={() => {
                      if (editedTitle.trim() && editedTitle !== project.name) {
                        saveTitle();
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        if (
                          editedTitle.trim() &&
                          editedTitle !== project.name
                        ) {
                          saveTitle();
                        }
                      }
                    }}
                    disabled={isSaving}
                    className={styles.inputField}
                    placeholder="e.g. Physics Mechanics"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Subject */}
          <div className={styles.metaListItem}>
            <div className={styles.metaListLabel}>
              <Layers size={16} /> Subject
              <InfoTooltip content="The primary academic subject of the project." />
            </div>
            <div className={styles.metaListValueArea}>
              <div className={styles.inlineEditRow}>
                <div className={styles.inputWrapper}>
                  <input
                    type="text"
                    value={editedSubject}
                    onChange={(e) => setEditedSubject(e.target.value)}
                    onBlur={() => {
                      if (editedSubject !== project.subject) {
                        handleSaveAnalyzer();
                      }
                    }}
                    disabled={isSaving}
                    className={styles.inputField}
                    placeholder="e.g. Mathematics"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Tutor Persona */}
          <div className={styles.metaListItem}>
            <div className={styles.metaListLabel}>
              <User size={16} /> Tutor Persona
              <InfoTooltip content="The personality and teaching behavior of the AI tutor." />
            </div>
            <div className={styles.metaListValueArea}>
              <div className={styles.inlineEditRow}>
                <div className={styles.inputWrapper}>
                  <Select
                    options={tutorPersonaOptions}
                    value={editedTutorPersona}
                    onChange={(e) => {
                      setEditedTutorPersona(e.target.value as TutorPersona);
                      setTimeout(() => handleSaveOverview(), 0);
                    }}
                    disabled={isSaving}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Language */}
          <div className={styles.metaListItem}>
            <div className={styles.metaListLabel}>
              <Globe size={16} /> Language
              <InfoTooltip content="The primary communication language used by the AI tutor." />
            </div>
            <div className={styles.metaListValueArea}>
              <div className={styles.inlineEditRow}>
                <div className={styles.inputWrapper}>
                  <Select
                    options={tutorLanguageOptions}
                    value={editedLanguage}
                    onChange={(e) => {
                      setEditedLanguage(e.target.value as TutorLanguage);
                      setTimeout(() => handleSaveOverview(), 0);
                    }}
                    disabled={isSaving}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Prior Knowledge */}
          <div className={styles.metaListItem}>
            <div className={styles.metaListLabel}>
              <Brain size={16} /> Prior Knowledge
              <InfoTooltip content="Your initial familiarity with the subject to calibrate instructions." />
            </div>
            <div className={styles.metaListValueArea}>
              <div className={styles.inlineEditRow}>
                <div className={styles.inputWrapper}>
                  <Select
                    options={priorKnowledgeOptions}
                    value={editedPriorKnowledge}
                    onChange={(e) => {
                      setEditedPriorKnowledge(
                        e.target.value as PriorKnowledgeLevel
                      );
                      setTimeout(() => handleSaveOverview(), 0);
                    }}
                    disabled={isSaving}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Grade Level */}
          <div className={styles.metaListItem}>
            <div className={styles.metaListLabel}>
              <Layers size={16} /> Grade Level
              <InfoTooltip content="The target academic difficulty and study tier." />
            </div>
            <div className={styles.metaListValueArea}>
              <div className={styles.inlineEditRow}>
                <div className={styles.inputWrapper}>
                  <Select
                    options={[
                      { value: '', label: 'Select grade level...' },
                      ...gradeLevelOptions,
                    ]}
                    value={editedGradeLevel}
                    onChange={(e) => {
                      setEditedGradeLevel(e.target.value);
                      setTimeout(() => handleSaveAnalyzer(), 0);
                    }}
                    disabled={isSaving}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Curriculum */}
          <div className={styles.metaListItem}>
            <div className={styles.metaListLabel}>
              <Layers size={16} /> Curriculum
              <InfoTooltip content="The regional standards applied." />
            </div>
            <div className={styles.metaListValueArea}>
              <div className={styles.inlineEditRow}>
                <div className={styles.inputWrapper}>
                  <Select
                    options={[
                      { value: '', label: 'Select curriculum...' },
                      ...curriculumOptions,
                    ]}
                    value={editedCurriculum}
                    onChange={(e) => {
                      setEditedCurriculum(e.target.value);
                      setTimeout(() => handleSaveAnalyzer(), 0);
                    }}
                    disabled={isSaving}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
