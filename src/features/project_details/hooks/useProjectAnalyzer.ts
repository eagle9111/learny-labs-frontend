import { useState, useEffect } from 'react';
import { Project } from '@/core/interfaces/session.interface';
import { projectDetailsApiService, AnalyzerOptionsResponse } from '../services/project_details_api.service';
import { ProjectDetailsFormatterService } from '../services/project_details_formatter.service';
import { showAlert } from '@/core/shared/alert';

export const useProjectAnalyzer = (project: Project, onUpdate?: (updated: Project) => void) => {
  const [analyzerOptions, setAnalyzerOptions] = useState<AnalyzerOptionsResponse | null>(null);
  const [isEditingAnalyzer, setIsEditingAnalyzer] = useState(false);
  const [editedSubject, setEditedSubject] = useState(project.subject || '');
  const [editedGradeLevel, setEditedGradeLevel] = useState(project.grade_level || '');
  const [editedCurriculum, setEditedCurriculum] = useState(project.curriculum || '');
  const [isSavingAnalyzer, setIsSavingAnalyzer] = useState(false);

  useEffect(() => {
    projectDetailsApiService.fetchQuestionAnalyzerOptions()
      .then(data => setAnalyzerOptions(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setEditedSubject(project.subject || '');
    setEditedGradeLevel(project.grade_level || '');
    setEditedCurriculum(project.curriculum || '');
  }, [project]);

  const saveAnalyzerDetails = async () => {
    setIsSavingAnalyzer(true);
    try {
      const updated = await projectDetailsApiService.updateProject(project.id, {
        subject: editedSubject || null,
        grade_level: editedGradeLevel || null,
        curriculum: editedCurriculum || null
      });
      setIsEditingAnalyzer(false);
      showAlert.success("AI Scope updated");
      if (onUpdate) {
        onUpdate(updated);
      }
    } catch (err) {
      // Handled by API interceptor
    } finally {
      setIsSavingAnalyzer(false);
    }
  };

  const cancelAnalyzerEdit = () => {
    setIsEditingAnalyzer(false);
    setEditedSubject(project.subject || '');
    setEditedGradeLevel(project.grade_level || '');
    setEditedCurriculum(project.curriculum || '');
  };

  const subjectOptions = analyzerOptions?.subjects || [];
  const gradeLevelOptions = analyzerOptions?.grade_levels || [];
  const curriculumOptions = ProjectDetailsFormatterService.formatCurriculumOptions(analyzerOptions);

  return {
    isEditingAnalyzer,
    editedSubject,
    editedGradeLevel,
    editedCurriculum,
    isSavingAnalyzer,
    setEditedSubject,
    setEditedGradeLevel,
    setEditedCurriculum,
    setIsEditingAnalyzer,
    saveAnalyzerDetails,
    cancelAnalyzerEdit,
    analyzerOptions,
    subjectOptions,
    gradeLevelOptions,
    curriculumOptions
  };
};
