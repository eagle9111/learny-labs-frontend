'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { projectDetailsApiService } from '../services/project_details_api.service';
import { QuizStudentQuestion } from '@/core/interfaces/quiz.interface';
import { HardcoreQuizResultResponse } from '@/core/interfaces/hardcore_quiz.interface';

export interface UseHardcoreQuizPlayerProps {
  projectId: string;
  quizIds?: string[];
  sessionIds?: string[];
  maxQuestions?: number;
}

export function useHardcoreQuizPlayer({
  projectId,
  quizIds,
  sessionIds,
  maxQuestions = 50,
}: UseHardcoreQuizPlayerProps) {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [questions, setQuestions] = useState<QuizStudentQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  // User answers map: question_id -> selected option ('A', 'B', 'C', 'D') or null for timed out
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string | null>>({});
  const [timedOutQuestionIds, setTimedOutQuestionIds] = useState<string[]>([]);

  // Per-question countdown timer state
  const [timeRemaining, setTimeRemaining] = useState<number>(60);
  const [initialTimeForCurrent, setInitialTimeForCurrent] = useState<number>(60);
  const [totalSecondsElapsed, setTotalSecondsElapsed] = useState<number>(0);

  // Completion & grading
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [result, setResult] = useState<HardcoreQuizResultResponse | null>(null);

  // Fullscreen state
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Refs for tracking state inside intervals without causing re-subscriptions
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const totalElapsedTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isAdvancingRef = useRef<boolean>(false);
  const isSubmittingRef = useRef<boolean>(false);
  const questionStartTimeRef = useRef<number>(Date.now());
  const selectedAnswersRef = useRef<Record<string, string | null>>({});
  const timedOutQuestionIdsRef = useRef<string[]>([]);
  const questionsRef = useRef<QuizStudentQuestion[]>([]);
  const currentIndexRef = useRef<number>(0);
  const totalSecondsElapsedRef = useRef<number>(0);

  selectedAnswersRef.current = selectedAnswers;
  timedOutQuestionIdsRef.current = timedOutQuestionIds;
  questionsRef.current = questions;
  currentIndexRef.current = currentIndex;
  totalSecondsElapsedRef.current = totalSecondsElapsed;

  const currentQuestion = useMemo(() => {
    return questions[currentIndex];
  }, [questions, currentIndex]);

  const totalQuestions = questions.length;
  const isLastQuestion = currentIndex >= totalQuestions - 1;

  // Discrete progress percentage rounded to nearest 5 for CSS classes (p_0 ... p_100)
  const progressPercentage = useMemo(() => {
    if (totalQuestions === 0) return 0;
    const raw = ((currentIndex + 1) / totalQuestions) * 100;
    return Math.min(100, Math.max(0, Math.round(raw / 5) * 5));
  }, [currentIndex, totalQuestions]);

  // Discrete timer percentage rounded to nearest 5 for CSS classes (t_0 ... t_100)
  const timeProgressPercentage = useMemo(() => {
    if (initialTimeForCurrent <= 0) return 100;
    const raw = (timeRemaining / initialTimeForCurrent) * 100;
    return Math.min(100, Math.max(0, Math.round(raw / 5) * 5));
  }, [timeRemaining, initialTimeForCurrent]);

  const isTimeExpiring = timeRemaining <= 5 && timeRemaining > 0;

  // Toggle fullscreen
  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  }, []);

  // Serialized quizIds for stable effect
  const quizIdsKey = quizIds ? quizIds.join(',') : '';
  const sessionIdsKey = sessionIds ? sessionIds.join(',') : '';

  // Fetch hardcore question pool on mount
  useEffect(() => {
    let isMounted = true;
    const loadPool = async () => {
      if (!projectId) return;
      setIsLoading(true);
      setError(null);
      try {
        const parsedQuizIds = quizIdsKey ? quizIdsKey.split(',').filter(Boolean) : undefined;
        const parsedSessionIds = sessionIdsKey ? sessionIdsKey.split(',').filter(Boolean) : undefined;

        const poolData = await projectDetailsApiService.fetchHardcoreQuizPool(projectId, {
          quiz_ids: parsedQuizIds && parsedQuizIds.length > 0 ? parsedQuizIds : undefined,
          session_ids: parsedSessionIds && parsedSessionIds.length > 0 ? parsedSessionIds : undefined,
          max_questions: maxQuestions,
        });

        if (!isMounted) return;

        if (!poolData.questions || poolData.questions.length === 0) {
          setError('No questions available in the selected pool.');
          return;
        }

        setQuestions(poolData.questions);
        setCurrentIndex(0);
        const firstEst = poolData.questions[0].estimated_seconds || 60;
        setTimeRemaining(firstEst);
        setInitialTimeForCurrent(firstEst);
        questionStartTimeRef.current = Date.now();
      } catch (err: unknown) {
        if (!isMounted) return;
        const msg = err instanceof Error ? err.message : 'Failed to launch Hardcore Challenge';
        setError(msg);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadPool();
    return () => {
      isMounted = false;
    };
  }, [projectId, quizIdsKey, sessionIdsKey, maxQuestions]);

  // Track overall elapsed test time
  useEffect(() => {
    if (isLoading || isCompleted || questions.length === 0) return;

    totalElapsedTimerRef.current = setInterval(() => {
      setTotalSecondsElapsed((prev) => prev + 1);
    }, 1000);

    return () => {
      if (totalElapsedTimerRef.current) {
        clearInterval(totalElapsedTimerRef.current);
      }
    };
  }, [isLoading, isCompleted, questions.length]);

  // Submit test to backend
  const submitHardcoreTest = useCallback(
    async (finalAnswers: Record<string, string | null>, finalTimedOut: string[]) => {
      if (isSubmittingRef.current || isCompleted) return;
      isSubmittingRef.current = true;
      setIsSubmitting(true);

      if (timerRef.current) {
        clearInterval(timerRef.current);
      }

      try {
        const gradeResult = await projectDetailsApiService.submitHardcoreQuiz(projectId, {
          answers: finalAnswers,
          seconds_elapsed: totalSecondsElapsedRef.current,
          timed_out_question_ids: finalTimedOut,
        });
        setResult(gradeResult);
        setIsCompleted(true);
      } catch (err: unknown) {
        console.error('Failed to submit hardcore quiz:', err);
        setError('Failed to grade test submission.');
      } finally {
        setIsSubmitting(false);
        isSubmittingRef.current = false;
      }
    },
    [projectId, isCompleted]
  );

  // Transition to next question
  const advanceToNextQuestion = useCallback(
    (nextAnswers: Record<string, string | null>, nextTimedOut: string[]) => {
      const currentQIdx = currentIndexRef.current;
      const allQs = questionsRef.current;

      if (currentQIdx < allQs.length - 1) {
        const nextIdx = currentQIdx + 1;
        setCurrentIndex(nextIdx);
        const nextEst = allQs[nextIdx].estimated_seconds || 60;
        setTimeRemaining(nextEst);
        setInitialTimeForCurrent(nextEst);
        questionStartTimeRef.current = Date.now();
        isAdvancingRef.current = false;
      } else {
        // Finished all questions -> submit
        submitHardcoreTest(nextAnswers, nextTimedOut);
      }
    },
    [submitHardcoreTest]
  );

  // Handle Question Timeout (Timer hits 0)
  const handleTimeout = useCallback(() => {
    if (isAdvancingRef.current || isCompleted || isSubmittingRef.current) return;
    const currentQ = questionsRef.current[currentIndexRef.current];
    if (!currentQ) return;

    isAdvancingRef.current = true;

    const nextAnswers = { ...selectedAnswersRef.current, [currentQ.id]: null };
    const nextTimedOut = Array.from(new Set([...timedOutQuestionIdsRef.current, currentQ.id]));

    setSelectedAnswers(nextAnswers);
    setTimedOutQuestionIds(nextTimedOut);

    // Auto advance immediately
    advanceToNextQuestion(nextAnswers, nextTimedOut);
  }, [isCompleted, advanceToNextQuestion]);

  // Bulletproof Timestamp-Based Countdown Interval
  useEffect(() => {
    if (isLoading || isCompleted || !currentQuestion || isSubmitting) return;

    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    const initialSec = currentQuestion.estimated_seconds || 60;
    questionStartTimeRef.current = Date.now();

    timerRef.current = setInterval(() => {
      if (isAdvancingRef.current || isSubmittingRef.current) return;

      const elapsedSec = (Date.now() - questionStartTimeRef.current) / 1000;
      const remainingSec = Math.max(0, Math.ceil(initialSec - elapsedSec));

      setTimeRemaining(remainingSec);

      if (remainingSec <= 0) {
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
        handleTimeout();
      }
    }, 200);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isLoading, isCompleted, currentQuestion, isSubmitting, handleTimeout]);

  // User Answer Click (Instant Auto-Advance)
  const handleSelectOption = useCallback(
    (optionId: string) => {
      if (isAdvancingRef.current || !currentQuestion || isCompleted || isSubmitting) return;
      isAdvancingRef.current = true;

      if (timerRef.current) {
        clearInterval(timerRef.current);
      }

      const nextAnswers = { ...selectedAnswersRef.current, [currentQuestion.id]: optionId };
      setSelectedAnswers(nextAnswers);

      // 180ms snappy feedback then advance
      setTimeout(() => {
        advanceToNextQuestion(nextAnswers, timedOutQuestionIdsRef.current);
      }, 180);
    },
    [currentQuestion, isCompleted, isSubmitting, advanceToNextQuestion]
  );

  // Leave / Close
  const handleExit = useCallback(() => {
    router.push(`/sessions/${projectId}/quizzes`);
  }, [router, projectId]);

  // Restart / Try Again
  const handleRestart = useCallback(() => {
    window.location.reload();
  }, []);

  return {
    containerRef,
    isLoading,
    error,
    questions,
    currentIndex,
    currentQuestion,
    totalQuestions,
    selectedAnswers,
    timedOutQuestionIds,
    timeRemaining,
    initialTimeForCurrent,
    progressPercentage,
    timeProgressPercentage,
    isTimeExpiring,
    isSubmitting,
    isCompleted,
    result,
    totalSecondsElapsed,
    isFullscreen,
    toggleFullscreen,
    handleSelectOption,
    handleExit,
    handleRestart,
  };
}
