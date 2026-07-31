import { useState } from 'react';
import { useProjectDetailsContext } from '../context/ProjectDetailsContext';

export const useProjectSettings = () => {
  const { actions } = useProjectDetailsContext();
  const [editingField, setEditingField] = useState<string | null>(null);

  const handleSaveOverview = async () => {
    await actions.saveSessionOverview();
    setEditingField(null);
  };

  const handleSaveAnalyzer = async () => {
    await actions.saveAnalyzerDetails();
    setEditingField(null);
  };

  const cancelEdit = () => {
    actions.cancelOverviewEdit();
    actions.cancelAnalyzerEdit();
    setEditingField(null);
  };

  return {
    editingField,
    setEditingField,
    handleSaveOverview,
    handleSaveAnalyzer,
    cancelEdit
  };
};
