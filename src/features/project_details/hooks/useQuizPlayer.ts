'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { formatApiUrl } from '@/core/apis/api_helpers';
import { projectDetailsApiService } from '../services/project_details_api.service';
import {
  QuizTakeResponse,
  QuizSubmissionResult,
  QuestionGradingResult,
} from '@/core/interfaces/quiz.interface';

export type QuizResultsFilterType = 'all' | 'correct' | 'incorrect';

export interface UseQuizPlayerProps {
  projectId: string;
  quizId: string;
  onClose?: () => void;
}

export function useQuizPlayer({ projectId, quizId, onClose }: UseQuizPlayerProps) {
  const router = useRouter();
  const [quizData, setQuizData] = useState<QuizTakeResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submissionResult, setSubmissionResult] = useState<QuizSubmissionResult | null>(null);
  const [activeReviewIndex, setActiveReviewIndex] = useState<number>(0);
  const [resultsFilter, setResultsFilter] = useState<QuizResultsFilterType>('all');
  const [isExitConfirmOpen, setIsExitConfirmOpen] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const autoAdvanceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const saveProgressDebounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Synchronized refs to avoid stale closures in event listeners and unmount handlers
  const selectedAnswersRef = useRef<Record<string, string>>({});
  const submissionResultRef = useRef<QuizSubmissionResult | null>(null);
  const isLoadedRef = useRef<boolean>(false);

  useEffect(() => {
    selectedAnswersRef.current = selectedAnswers;
  }, [selectedAnswers]);

  useEffect(() => {
    submissionResultRef.current = submissionResult;
  }, [submissionResult]);

  const clearAutoAdvance = useCallback(() => {
    if (autoAdvanceTimeoutRef.current) {
      clearTimeout(autoAdvanceTimeoutRef.current);
      autoAdvanceTimeoutRef.current = null;
    }
  }, []);

  // Save progress helper - STRICT GUARD: never save before loadQuiz finishes
  const saveProgress = useCallback(
    async (answersToSave?: Record<string, string>, resetCompletion = false) => {
      if (!projectId || !quizId || !isLoadedRef.current) return;
      const targetAnswers = answersToSave ?? selectedAnswersRef.current;
      try {
        await projectDetailsApiService.saveQuizProgress(projectId, quizId, {
          answers: targetAnswers,
          seconds_elapsed: 0,
          reset_completion: resetCompletion,
        });
      } catch (err: unknown) {
        console.error('Failed to auto-save quiz progress:', err);
      }
    },
    [projectId, quizId]
  );

  // Clean up timers and save pending progress on unmount
  useEffect(() => {
    return () => {
      clearAutoAdvance();
      if (saveProgressDebounceTimerRef.current) {
        clearTimeout(saveProgressDebounceTimerRef.current);
        saveProgressDebounceTimerRef.current = null;
      }
      // Save latest answers on component unmount ONLY IF quiz was already loaded
      if (projectId && quizId && isLoadedRef.current && !submissionResultRef.current) {
        saveProgress(selectedAnswersRef.current);
      }
    };
  }, [clearAutoAdvance, projectId, quizId, saveProgress]);

  // Keepalive flush on page refresh, navigation, or browser tab close
  useEffect(() => {
    const handleFlushOnUnload = () => {
      if (!projectId || !quizId || !isLoadedRef.current || submissionResultRef.current) return;
      const payload = JSON.stringify({
        answers: selectedAnswersRef.current,
        seconds_elapsed: 0,
      });
      const url = formatApiUrl(`/projects/${projectId}/quizzes/${quizId}/progress`);
      try {
        fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true,
          credentials: 'include',
        }).catch(() => {});
      } catch {
        // Ignore unhandled fetch issues during teardown
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        handleFlushOnUnload();
      }
    };

    window.addEventListener('beforeunload', handleFlushOnUnload);
    window.addEventListener('pagehide', handleFlushOnUnload);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('beforeunload', handleFlushOnUnload);
      window.removeEventListener('pagehide', handleFlushOnUnload);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [projectId, quizId]);

  // Load anti-cheat quiz data and restore saved answers or direct submission results
  const loadQuiz = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await projectDetailsApiService.fetchQuizToTake(projectId, quizId);
      setQuizData(data);

      const restoredAnswers = (data.saved_answers && typeof data.saved_answers === 'object')
        ? data.saved_answers
        : {};

      setSelectedAnswers(restoredAnswers);
      selectedAnswersRef.current = restoredAnswers;
      isLoadedRef.current = true;

      // If already completed and graded, directly restore results view
      if (data.submission_result) {
        setSubmissionResult(data.submission_result);
        submissionResultRef.current = data.submission_result;
      } else {
        // Auto-navigate to first unanswered question if answers exist
        const questionsList = data.questions || [];
        const firstUnansweredIndex = questionsList.findIndex(
          (q) => !restoredAnswers[q.id]
        );

        if (firstUnansweredIndex > 0) {
          setCurrentIndex(firstUnansweredIndex);
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load quiz';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [projectId, quizId]);

  useEffect(() => {
    loadQuiz();
  }, [loadQuiz]);

  // Fullscreen event listener sync
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        const root = containerRef.current || document.documentElement;
        if (root.requestFullscreen) {
          await root.requestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        }
      }
    } catch {
      // Browser permissions or mobile fallbacks
    }
  }, []);

  const questions = useMemo(() => quizData?.questions || [], [quizData?.questions]);
  const totalQuestions = questions.length;
  const currentQuestion = questions[currentIndex] || null;

  const answeredCount = useMemo(() => {
    return Object.keys(selectedAnswers).length;
  }, [selectedAnswers]);

  const progressPercentage = useMemo(() => {
    if (totalQuestions === 0) return 0;
    return Math.round(((currentIndex + 1) / totalQuestions) * 100);
  }, [currentIndex, totalQuestions]);

  const answeredPercentage = useMemo(() => {
    if (totalQuestions === 0) return 0;
    return Math.round((answeredCount / totalQuestions) * 100);
  }, [answeredCount, totalQuestions]);

  const selectOption = useCallback(
    (questionId: string, optionId: string) => {
      if (submissionResult) return; // Locked once submitted

      clearAutoAdvance();

      const nextAnswers = {
        ...selectedAnswers,
        [questionId]: optionId,
      };

      setSelectedAnswers(nextAnswers);
      selectedAnswersRef.current = nextAnswers;

      // Debounced background progress save
      if (saveProgressDebounceTimerRef.current) {
        clearTimeout(saveProgressDebounceTimerRef.current);
      }
      saveProgressDebounceTimerRef.current = setTimeout(() => {
        saveProgress(nextAnswers);
        saveProgressDebounceTimerRef.current = null;
      }, 400);

      // Auto-advance to next question with comfortable smooth delay
      if (currentIndex < totalQuestions - 1) {
        autoAdvanceTimeoutRef.current = setTimeout(() => {
          setCurrentIndex((prev) => Math.min(prev + 1, totalQuestions - 1));
          autoAdvanceTimeoutRef.current = null;
        }, 400);
      }
    },
    [submissionResult, clearAutoAdvance, selectedAnswers, saveProgress, currentIndex, totalQuestions]
  );

  const goToNext = useCallback(() => {
    clearAutoAdvance();
    saveProgress(selectedAnswersRef.current);
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  }, [clearAutoAdvance, saveProgress, currentIndex, totalQuestions]);

  const goToPrev = useCallback(() => {
    clearAutoAdvance();
    saveProgress(selectedAnswersRef.current);
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  }, [clearAutoAdvance, saveProgress, currentIndex]);

  const goToQuestion = useCallback(
    (index: number) => {
      clearAutoAdvance();
      saveProgress(selectedAnswersRef.current);
      if (index >= 0 && index < totalQuestions) {
        setCurrentIndex(index);
      }
    },
    [clearAutoAdvance, saveProgress, totalQuestions]
  );

  // Submit and grade quiz securely
  const submitQuiz = useCallback(async () => {
    clearAutoAdvance();
    if (!projectId || !quizId) return;
    setIsSubmitting(true);
    try {
      const result = await projectDetailsApiService.submitQuizAnswers(projectId, quizId, {
        answers: selectedAnswers,
        seconds_elapsed: 0,
      });
      setSubmissionResult(result);
      submissionResultRef.current = result;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to submit quiz';
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  }, [clearAutoAdvance, projectId, quizId, selectedAnswers]);

  // Clear answer for current or specific question
  const clearCurrentAnswer = useCallback(
    (targetQuestionId?: string) => {
      if (submissionResult) return;
      const qId = targetQuestionId || currentQuestion?.id;
      if (!qId) return;

      clearAutoAdvance();

      if (saveProgressDebounceTimerRef.current) {
        clearTimeout(saveProgressDebounceTimerRef.current);
        saveProgressDebounceTimerRef.current = null;
      }

      const nextAnswers = { ...selectedAnswers };
      delete nextAnswers[qId];

      setSelectedAnswers(nextAnswers);
      selectedAnswersRef.current = nextAnswers;

      saveProgress(nextAnswers);
    },
    [submissionResult, currentQuestion, clearAutoAdvance, selectedAnswers, saveProgress]
  );

  // Reset all answers and start quiz afresh
  const resetAllAnswers = useCallback(() => {
    clearAutoAdvance();
    if (saveProgressDebounceTimerRef.current) {
      clearTimeout(saveProgressDebounceTimerRef.current);
      saveProgressDebounceTimerRef.current = null;
    }
    setSelectedAnswers({});
    selectedAnswersRef.current = {};
    setSubmissionResult(null);
    submissionResultRef.current = null;
    setCurrentIndex(0);
    setActiveReviewIndex(0);
    setResultsFilter('all');
    saveProgress({}, true);
  }, [clearAutoAdvance, saveProgress]);

  // Retake
  const handleRetake = useCallback(() => {
    clearAutoAdvance();
    if (saveProgressDebounceTimerRef.current) {
      clearTimeout(saveProgressDebounceTimerRef.current);
      saveProgressDebounceTimerRef.current = null;
    }
    setSelectedAnswers({});
    selectedAnswersRef.current = {};
    setSubmissionResult(null);
    submissionResultRef.current = null;
    setCurrentIndex(0);
    setActiveReviewIndex(0);
    setResultsFilter('all');
    saveProgress({}, true);
  }, [clearAutoAdvance, saveProgress]);

  // Perform exit navigation
  const executeExitNavigation = useCallback(() => {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    // Save answers before exiting
    saveProgress(selectedAnswersRef.current);
    if (onClose) {
      onClose();
    } else {
      router.push(`/sessions/${projectId}/quizzes`);
    }
  }, [onClose, router, projectId, saveProgress]);

  // Exit handlers
  const requestExit = useCallback(() => {
    clearAutoAdvance();
    if (!submissionResult && answeredCount > 0 && !isSubmitting) {
      setIsExitConfirmOpen(true);
    } else {
      executeExitNavigation();
    }
  }, [clearAutoAdvance, submissionResult, answeredCount, isSubmitting, executeExitNavigation]);

  const confirmExit = useCallback(() => {
    clearAutoAdvance();
    setIsExitConfirmOpen(false);
    executeExitNavigation();
  }, [clearAutoAdvance, executeExitNavigation]);

  const cancelExit = useCallback(() => {
    setIsExitConfirmOpen(false);
  }, []);

  // Filtered results for the review screen
  const filteredResults = useMemo<QuestionGradingResult[]>(() => {
    if (!submissionResult) return [];
    if (resultsFilter === 'correct') {
      return submissionResult.results.filter((r) => r.is_correct);
    }
    if (resultsFilter === 'incorrect') {
      return submissionResult.results.filter((r) => !r.is_correct);
    }
    return submissionResult.results;
  }, [submissionResult, resultsFilter]);

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't capture when typing in inputs or if modal is in confirm state
      if (
        isExitConfirmOpen ||
        ['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName || '')
      ) {
        return;
      }

      if (isLoading || isSubmitting) return;

      // Taking quiz shortcuts
      if (!submissionResult && currentQuestion) {
        const key = e.key.toUpperCase();
        const optionKeys = ['A', 'B', 'C', 'D'];
        const numKeys = ['1', '2', '3', '4'];

        // Select option by A/B/C/D
        if (optionKeys.includes(key)) {
          const opt = currentQuestion.options.find(
            (o) => o.id.toUpperCase() === key
          );
          if (opt) {
            e.preventDefault();
            selectOption(currentQuestion.id, opt.id);
          }
          return;
        }

        // Select option by 1/2/3/4
        const numIndex = numKeys.indexOf(key);
        if (numIndex !== -1 && currentQuestion.options[numIndex]) {
          e.preventDefault();
          selectOption(currentQuestion.id, currentQuestion.options[numIndex].id);
          return;
        }

        // Navigation shortcuts
        if (e.key === 'ArrowRight' || e.key === 'k') {
          e.preventDefault();
          goToNext();
          return;
        }

        if (e.key === 'ArrowLeft' || e.key === 'j') {
          e.preventDefault();
          goToPrev();
          return;
        }

        // Enter to advance or submit
        if (e.key === 'Enter') {
          e.preventDefault();
          if (currentIndex < totalQuestions - 1) {
            goToNext();
          } else if (answeredCount > 0) {
            submitQuiz();
          }
          return;
        }
      }

      // Escape key to close/exit
      if (e.key === 'Escape') {
        e.preventDefault();
        requestExit();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    isExitConfirmOpen,
    isLoading,
    isSubmitting,
    submissionResult,
    currentQuestion,
    selectOption,
    goToNext,
    goToPrev,
    currentIndex,
    totalQuestions,
    answeredCount,
    submitQuiz,
    requestExit,
  ]);

  return {
    containerRef,
    quizData,
    isLoading,
    error,
    currentQuestion,
    currentIndex,
    totalQuestions,
    questions,
    selectedAnswers,
    answeredCount,
    progressPercentage,
    answeredPercentage,
    isSubmitting,
    submissionResult,
    activeReviewIndex,
    setActiveReviewIndex,
    resultsFilter,
    setResultsFilter,
    filteredResults,
    isFullscreen,
    toggleFullscreen,
    isExitConfirmOpen,
    requestExit,
    confirmExit,
    cancelExit,
    selectOption,
    clearCurrentAnswer,
    resetAllAnswers,
    goToNext,
    goToPrev,
    goToQuestion,
    submitQuiz,
    handleRetake,
    closeModal: requestExit,
  };
}
