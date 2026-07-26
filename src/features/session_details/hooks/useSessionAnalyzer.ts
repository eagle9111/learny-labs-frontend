import { useState, useEffect } from 'react';
import { Session, QuestionAnalyzer } from '@/core/interfaces/session.interface';
import { sessionDetailsApiService, AnalyzerOptionsResponse } from '../services/session_details_api.service';
import { SessionDetailsFormatterService } from '../services/session_details_formatter.service';
import { showAlert } from '@/core/shared/alert';

export const useSessionAnalyzer = (session: Session, onUpdate?: (updated: Session) => void) => {
  const [analyzer, setAnalyzer] = useState<QuestionAnalyzer | null>(session.question_analyzer || null);
  const [analyzerOptions, setAnalyzerOptions] = useState<AnalyzerOptionsResponse | null>(null);
  const [isEditingAnalyzer, setIsEditingAnalyzer] = useState(false);
  const [editedSubject, setEditedSubject] = useState(session.question_analyzer?.subject || '');
  const [editedGradeLevel, setEditedGradeLevel] = useState(session.question_analyzer?.grade_level || '');
  const [editedCurriculum, setEditedCurriculum] = useState(session.question_analyzer?.curriculum || '');
  const [editedObjectives, setEditedObjectives] = useState(session.question_analyzer?.learning_objectives || '');
  const [isSavingAnalyzer, setIsSavingAnalyzer] = useState(false);

  useEffect(() => {
    sessionDetailsApiService.fetchQuestionAnalyzerOptions()
      .then(data => setAnalyzerOptions(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (analyzer) {
      setEditedSubject(analyzer.subject || '');
      setEditedGradeLevel(analyzer.grade_level || '');
      setEditedCurriculum(analyzer.curriculum || '');
      setEditedObjectives(analyzer.learning_objectives || '');
    }
  }, [analyzer]);

  const saveAnalyzerDetails = async () => {
    if (!analyzer || !analyzer.id) return;
    setIsSavingAnalyzer(true);
    try {
      const updated = await sessionDetailsApiService.updateQuestionAnalyzer(analyzer.id, {
        subject: editedSubject || null,
        grade_level: editedGradeLevel || null,
        curriculum: editedCurriculum || null,
        learning_objectives: editedObjectives || null
      });
      setAnalyzer(updated);
      setIsEditingAnalyzer(false);
      showAlert.success("AI Scope updated");
      if (onUpdate) {
        onUpdate({ ...session, question_analyzer: updated });
      }
    } catch (err) {
      // Handled by API interceptor
    } finally {
      setIsSavingAnalyzer(false);
    }
  };

  const cancelAnalyzerEdit = () => {
    setIsEditingAnalyzer(false);
    setEditedSubject(analyzer?.subject || '');
    setEditedGradeLevel(analyzer?.grade_level || '');
    setEditedCurriculum(analyzer?.curriculum || '');
    setEditedObjectives(analyzer?.learning_objectives || '');
  };

  const subjectOptions = analyzerOptions?.subjects || [];
  const gradeLevelOptions = analyzerOptions?.grade_levels || [];
  const curriculumOptions = SessionDetailsFormatterService.formatCurriculumOptions(analyzerOptions);

  return {
    analyzer,
    isEditingAnalyzer,
    editedSubject,
    editedGradeLevel,
    editedCurriculum,
    editedObjectives,
    isSavingAnalyzer,
    setEditedSubject,
    setEditedGradeLevel,
    setEditedCurriculum,
    setEditedObjectives,
    setIsEditingAnalyzer,
    saveAnalyzerDetails,
    cancelAnalyzerEdit,
    setAnalyzer,
    analyzerOptions,
    subjectOptions,
    gradeLevelOptions,
    curriculumOptions
  };
};
