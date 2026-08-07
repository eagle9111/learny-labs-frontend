'use client';
import React, { useState } from 'react';
import { useProjectDetailsStore } from '../../store/projectDetailsStore';
import { ProjectConfigurationSection } from './components/ProjectConfigurationSection';
import { PersonalizationSection } from './components/PersonalizationSection';
import { DangerZoneSection } from './components/DangerZoneSection';
import { AgentModeSection } from './components/AgentModeSection';
import styles from '../ProjectViews.module.css';

export const ProjectSettingsView = () => {
  const project = useProjectDetailsStore(s => s.project);
  const [editingField, setEditingField] = useState<string | null>(null);

  const saveOverview = useProjectDetailsStore(s => s.saveOverview);
  const saveAnalyzer = useProjectDetailsStore(s => s.saveAnalyzer);
  const cancelOverviewEdit = useProjectDetailsStore(s => s.cancelOverviewEdit);
  const cancelAnalyzerEdit = useProjectDetailsStore(s => s.cancelAnalyzerEdit);

  const handleStartEdit = (field: string) => {
    cancelOverviewEdit();
    cancelAnalyzerEdit();
    setEditingField(field);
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

  return (
    <div className={styles.tabContent}>
      <div className={styles.pageContainer}>
        
        <AgentModeSection
          editingField={editingField}
          handleStartEdit={handleStartEdit}
          handleSaveOverview={handleSaveOverview}
          cancelEdit={cancelEdit}
        />

        <ProjectConfigurationSection
          editingField={editingField}
          handleStartEdit={handleStartEdit}
          handleSaveOverview={handleSaveOverview}
          handleSaveAnalyzer={handleSaveAnalyzer}
          cancelEdit={cancelEdit}
        />

        <PersonalizationSection
          editingField={editingField}
          handleStartEdit={handleStartEdit}
          handleSaveOverview={handleSaveOverview}
          cancelEdit={cancelEdit}
        />

        <DangerZoneSection />
        
      </div>
    </div>
  );
};
