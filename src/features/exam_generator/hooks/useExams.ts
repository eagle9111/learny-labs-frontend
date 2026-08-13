'use client';
import { useState, useEffect, useCallback } from 'react';
import { fetchExams, Exam } from '@/core/services/exam.service';

export const useExams = () => {
  const [exams, setExams] = useState<Exam[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadExams = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchExams();
      setExams(data);
    } catch (err: any) {
      console.error('Failed to load exams', err);
      setError(err.message || 'Failed to load exams');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExams();
  }, [loadExams]);

  const handleExamDeleted = useCallback((examId: string) => {
    setExams(prev => prev.filter(e => e.id !== examId));
  }, []);

  return {
    exams,
    isLoading,
    error,
    refresh: loadExams,
    handleExamDeleted
  };
};
