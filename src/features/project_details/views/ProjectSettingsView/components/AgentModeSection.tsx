import React from 'react';
import { Settings2, Pencil, Check, X, Brain } from 'lucide-react';
import { useProjectDetailsStore } from '../../../store/projectDetailsStore';
import { ProjectDetailsFormatterService } from '../../../services/project_details_formatter.service';
import { AgentMode } from '@/core/interfaces/session.interface';
import { Select } from '@/core/shared/components/Select/Select';
import { InfoTooltip } from '@/core/shared/components/InfoTooltip/InfoTooltip';
import styles from '../../ProjectViews.module.css';

interface AgentModeSectionProps {
  editingField: string | null;
  handleStartEdit: (field: string) => void;
  handleSaveOverview: () => void;
  cancelEdit: () => void;
}

export const AgentModeSection: React.FC<AgentModeSectionProps> = ({
  editingField,
  handleStartEdit,
  handleSaveOverview,
  cancelEdit,
}) => {
  const project = useProjectDetailsStore(s => s.project);
  const isSaving = useProjectDetailsStore(s => s.isSaving);

  const editedAgentMode = useProjectDetailsStore(s => s.editedAgentMode);
  const setEditedAgentMode = useProjectDetailsStore(s => s.setEditedAgentMode);

  if (!project) return null;

  return (
    <div className={styles.sidebarCard} style={{ marginBottom: '2rem' }}>
      <div className={styles.sidebarCardHeader}>
        <Brain size={16} />
        <h3>AI Agent Mode</h3>
      </div>
      
      <div className={styles.sidebarCardBody}>
        <div className={styles.metadataList}>
          {/* Agent Mode */}
          <div className={styles.metaListItem}>
            <div className={styles.metaListLabel}>
              <Brain size={16} /> Agent Mode
              <InfoTooltip content="Normal: Acts as a reactive tutor. Auto: Acts as a proactive teacher leading the class." />
            </div>
            <div className={styles.metaListValueArea}>
              <div className={styles.inlineEditRow}>
                <div style={{ flex: 1 }}>
                  <Select 
                    options={ProjectDetailsFormatterService.getAgentModeOptions()}
                    value={editedAgentMode}
                    onChange={(e) => {
                      setEditedAgentMode(e.target.value as AgentMode);
                      setTimeout(() => handleSaveOverview(), 0);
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
