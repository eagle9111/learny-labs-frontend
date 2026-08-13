import { useState, useEffect, useCallback } from 'react';
import { fetchExam, Exam } from '@/core/services/exam.service';

export const useExamDetails = (examId: string) => {
  const [exam, setExam] = useState<Exam | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadExam = useCallback(async () => {
    if (!examId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchExam(examId);
      setExam(data);
    } catch (err: any) {
      console.error('Failed to load exam', err);
      setError(err.message || 'Failed to load exam details');
    } finally {
      setIsLoading(false);
    }
  }, [examId]);

  useEffect(() => {
    loadExam();
  }, [loadExam]);

  return {
    exam,
    isLoading,
    error,
    refresh: loadExam
  };
};
