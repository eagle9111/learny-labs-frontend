'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useProjectDetailsStore } from '../store/projectDetailsStore';
import { projectDetailsApiService } from '../services/project_details_api.service';
import { useConfirmDialogStore } from '@/core/store/confirmDialogStore';
import { QuizSummary, QuizStatus } from '@/core/interfaces/quiz.interface';

export function useProjectQuizzes() {
  const router = useRouter();
  const project = useProjectDetailsStore((s) => s.project);
  const projectId = project?.id;
  const quizRefreshTrigger = useProjectDetailsStore((s) => s.quizRefreshTrigger);
  const setIsQuizModalOpen = useProjectDetailsStore((s) => s.setIsQuizModalOpen);

  const confirm = useConfirmDialogStore((state) => state.confirm);

  const [quizzes, setQuizzes] = useState<QuizSummary[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedQuizIdForTaking, setSelectedQuizIdForTaking] = useState<string | null>(null);
  const [isTakeModalOpen, setIsTakeModalOpen] = useState<boolean>(false);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);

  const pollTimerRef = useRef<NodeJS.Timeout | null>(null);

  const fetchQuizzes = useCallback(
    async (isBackground: boolean = false) => {
      if (!projectId) return;
      if (!isBackground) {
        setIsLoading(true);
      }
      setError(null);
      try {
        const data = await projectDetailsApiService.fetchProjectQuizzes(projectId);
        setQuizzes(data);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Failed to load quizzes';
        if (!isBackground) {
          setError(msg);
        }
      } finally {
        if (!isBackground) {
          setIsLoading(false);
        }
      }
    },
    [projectId]
  );

  // Initial load when projectId changes
  useEffect(() => {
    if (projectId) {
      fetchQuizzes(false);
    } else {
      setQuizzes([]);
      setIsLoading(false);
    }
  }, [projectId, fetchQuizzes]);

  // Refresh when trigger fires (e.g. from navbar modal create)
  useEffect(() => {
    if (quizRefreshTrigger > 0 && projectId) {
      fetchQuizzes(true);
    }
  }, [quizRefreshTrigger, projectId, fetchQuizzes]);

  // Polling for generating quizzes
  useEffect(() => {
    const hasGeneratingQuizzes = quizzes.some(
      (q) => q.status === QuizStatus.GENERATING || q.status === QuizStatus.PENDING
    );

    if (hasGeneratingQuizzes && projectId) {
      if (!pollTimerRef.current) {
        pollTimerRef.current = setInterval(() => {
          fetchQuizzes(true);
        }, 3500);
      }
    } else {
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
        pollTimerRef.current = null;
      }
    }

    return () => {
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
        pollTimerRef.current = null;
      }
    };
  }, [quizzes, projectId, fetchQuizzes]);

  // Delete quiz with confirmation popup
  const handleDeleteQuiz = useCallback(
    async (quizId: string, quizTitle?: string) => {
      if (!projectId) return;

      const titleToDisplay = quizTitle ? `"${quizTitle}"` : 'this quiz';
      await confirm({
        title: 'Delete MCQ Quiz',
        message: `Are you sure you want to delete ${titleToDisplay}? All generated practice questions and student performance records will be permanently removed.`,
        confirmText: 'Delete Quiz',
        cancelText: 'Keep Quiz',
        isDestructive: true,
        action: async () => {
          setIsDeletingId(quizId);
          try {
            await projectDetailsApiService.deleteProjectQuiz(projectId, quizId);
            setQuizzes((prev) => prev.filter((q) => q.id !== quizId));
          } catch (err: unknown) {
            console.error('Error deleting quiz:', err);
          } finally {
            setIsDeletingId(null);
          }
        },
      });
    },
    [projectId, confirm]
  );

  const openCreateModal = useCallback(() => {
    setIsQuizModalOpen(true);
  }, [setIsQuizModalOpen]);

  const closeCreateModal = useCallback(() => {
    setIsQuizModalOpen(false);
  }, [setIsQuizModalOpen]);

  const openTakeModal = useCallback(
    (quizId: string) => {
      if (projectId) {
        router.push(`/sessions/${projectId}/quizzes/${quizId}`);
      } else {
        setSelectedQuizIdForTaking(quizId);
        setIsTakeModalOpen(true);
      }
    },
    [projectId, router]
  );

  const closeTakeModal = useCallback(() => {
    setSelectedQuizIdForTaking(null);
    setIsTakeModalOpen(false);
  }, []);

  const handleQuizCreated = useCallback(() => {
    setIsQuizModalOpen(false);
    fetchQuizzes(true);
  }, [setIsQuizModalOpen, fetchQuizzes]);

  return {
    project,
    quizzes,
    isLoading,
    error,
    selectedQuizIdForTaking,
    isTakeModalOpen,
    isDeletingId,
    openCreateModal,
    closeCreateModal,
    openTakeModal,
    closeTakeModal,
    handleDeleteQuiz,
    handleQuizCreated,
    refetchQuizzes: () => fetchQuizzes(false),
  };
}
