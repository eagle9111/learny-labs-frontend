'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { QuizSummary, QuizStatus } from '@/core/interfaces/quiz.interface';

export interface UseHardcoreQuizLauncherProps {
  isOpen: boolean;
  quizzes: QuizSummary[];
  onLaunch: (selectedQuizIds: string[]) => void;
  onClose: () => void;
}

export function useHardcoreQuizLauncher({
  isOpen,
  quizzes,
  onLaunch,
  onClose,
}: UseHardcoreQuizLauncherProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedQuizIds, setSelectedQuizIds] = useState<string[]>([]);

  const readyQuizzes = useMemo(() => {
    return quizzes.filter((q) => q.status === QuizStatus.READY);
  }, [quizzes]);

  const isUnlocked = readyQuizzes.length >= 3;
  const quizzesNeeded = Math.max(0, 3 - readyQuizzes.length);
  const unlockProgressPct = Math.min(100, Math.round((readyQuizzes.length / 3) * 100));

  // Reset step to 1 and initialize selected quiz IDs whenever the modal opens
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setSelectedQuizIds(readyQuizzes.map((q) => q.id));
    }
  }, [isOpen, readyQuizzes]);

  const estimatedPoolQuestions = useMemo(() => {
    if (selectedQuizIds.length === 0) return 0;
    const selectedSet = new Set(selectedQuizIds);
    return readyQuizzes
      .filter((q) => selectedSet.has(q.id))
      .reduce((acc, q) => acc + (q.total_questions || q.max_questions || 10), 0);
  }, [readyQuizzes, selectedQuizIds]);

  const cappedQuestionsCount = Math.min(50, estimatedPoolQuestions);
  const estimatedTimeMinutes = Math.max(1, Math.round((cappedQuestionsCount * 60) / 60));
  const isAllSelected = readyQuizzes.length > 0 && selectedQuizIds.length === readyQuizzes.length;

  const toggleQuiz = useCallback((quizId: string) => {
    setSelectedQuizIds((prev) =>
      prev.includes(quizId) ? prev.filter((id) => id !== quizId) : [...prev, quizId]
    );
  }, []);

  const toggleSelectAll = useCallback(() => {
    if (selectedQuizIds.length === readyQuizzes.length) {
      setSelectedQuizIds([]);
    } else {
      setSelectedQuizIds(readyQuizzes.map((q) => q.id));
    }
  }, [selectedQuizIds.length, readyQuizzes]);

  const goToNextStep = useCallback(() => {
    if (isUnlocked) {
      setStep(2);
    }
  }, [isUnlocked]);

  const goToPrevStep = useCallback(() => {
    setStep(1);
  }, []);

  const handleStart = useCallback(() => {
    if (selectedQuizIds.length === 0 || cappedQuestionsCount === 0) return;
    onClose();
    onLaunch(selectedQuizIds);
  }, [selectedQuizIds, cappedQuestionsCount, onClose, onLaunch]);

  return {
    step,
    setStep,
    readyQuizzes,
    isUnlocked,
    quizzesNeeded,
    unlockProgressPct,
    selectedQuizIds,
    estimatedPoolQuestions,
    cappedQuestionsCount,
    estimatedTimeMinutes,
    isAllSelected,
    toggleQuiz,
    setSelectedQuizIds,
    toggleSelectAll,
    goToNextStep,
    goToPrevStep,
    handleStart,
  };
}
