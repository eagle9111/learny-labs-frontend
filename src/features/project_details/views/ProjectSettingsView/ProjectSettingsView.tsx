'use client';

import React, { useState } from 'react';
import { Settings2 } from 'lucide-react';
import { useProjectDetailsStore } from '../../store/projectDetailsStore';
import { ProjectConfigurationSection } from './components/ProjectConfigurationSection';
import { PersonalizationSection } from './components/PersonalizationSection';
import { DangerZoneSection } from './components/DangerZoneSection';
import { ProjectSettingsSkeleton } from '../../components/skeletons/ProjectSettingsSkeleton/ProjectSettingsSkeleton';
import styles from '../ProjectViews.module.css';

export const ProjectSettingsView = () => {
  const project = useProjectDetailsStore((s) => s.project);
  const [editingField, setEditingField] = useState<string | null>(null);

  const saveOverview = useProjectDetailsStore((s) => s.saveOverview);
  const saveAnalyzer = useProjectDetailsStore((s) => s.saveAnalyzer);
  const cancelOverviewEdit = useProjectDetailsStore((s) => s.cancelOverviewEdit);
  const cancelAnalyzerEdit = useProjectDetailsStore((s) => s.cancelAnalyzerEdit);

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

  if (!project) {
    return <ProjectSettingsSkeleton />;
  }

  return (
    <div className={styles.transcriptsTabContent}>
      <div className={styles.transcriptsSidebarCard}>
        {/* Unified Header & Controls Bar */}
        <div className={styles.mediaUnifiedHeader}>
          <div className={styles.mediaHeaderTitleSection}>
            <div className={styles.mediaHeaderIconBadge}>
              <Settings2 size={18} />
            </div>
            <div className={styles.mediaHeaderMeta}>
              <h3 className={styles.mediaHeaderHeading}>Project Config</h3>
              <span className={styles.mediaHeaderSubtext}>
                Configure project options, AI tutor persona & voice defaults
              </span>
            </div>
          </div>
        </div>

        <div className={styles.transcriptsSidebarCardBody}>
          <div className={styles.settingsBodyContainer}>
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
      </div>
    </div>
  );
};
