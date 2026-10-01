import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useProjectDetailsStore } from '../store/projectDetailsStore';
import { projectDetailsApiService } from '../services/project_details_api.service';
import { QuizPdfExportService } from '../services/quiz_pdf_export.service';
import { useConfirmDialogStore } from '@/core/store/confirmDialogStore';
import { QuizSummary, QuizStatus } from '@/core/interfaces/quiz.interface';
import { Session } from '@/core/interfaces/session.interface';

export function useProjectQuizzes() {
  const router = useRouter();
  const project = useProjectDetailsStore((s) => s.project);
  const projectId = project?.id;
  const quizRefreshTrigger = useProjectDetailsStore((s) => s.quizRefreshTrigger);
  const isQuizModalOpen = useProjectDetailsStore((s) => s.isQuizModalOpen);
  const setIsQuizModalOpen = useProjectDetailsStore((s) => s.setIsQuizModalOpen);
  const isHardcoreModalOpen = useProjectDetailsStore((s) => s.isHardcoreModalOpen);
  const setIsHardcoreModalOpen = useProjectDetailsStore((s) => s.setIsHardcoreModalOpen);
  const setIsAnyQuizGenerating = useProjectDetailsStore((s) => s.setIsAnyQuizGenerating);

  const confirm = useConfirmDialogStore((state) => state.confirm);

  const [quizzes, setQuizzes] = useState<QuizSummary[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedQuizForDetails, setSelectedQuizForDetails] = useState<QuizSummary | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState<boolean>(false);

  const [selectedQuizIdForTaking, setSelectedQuizIdForTaking] = useState<string | null>(null);
  const [isTakeModalOpen, setIsTakeModalOpen] = useState<boolean>(false);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);
  const [isRetryingId, setIsRetryingId] = useState<string | null>(null);
  const [isContinuingId, setIsContinuingId] = useState<string | null>(null);
  const [isSolvingId, setIsSolvingId] = useState<string | null>(null);

  const pollTimerRef = useRef<NodeJS.Timeout | null>(null);
  const activeRequestIdRef = useRef<number>(0);

  const fetchQuizzes = useCallback(
    async (isBackground: boolean = false) => {
      if (!projectId) return;
      const reqId = ++activeRequestIdRef.current;
      if (!isBackground) {
        setIsLoading(true);
      }
      setError(null);
      try {
        const data = await projectDetailsApiService.fetchProjectQuizzes(projectId);
        if (activeRequestIdRef.current === reqId) {
          setQuizzes(data);
        }
      } catch (err: unknown) {
        if (activeRequestIdRef.current === reqId) {
          const msg = err instanceof Error ? err.message : 'Failed to load quizzes';
          if (!isBackground) {
            setError(msg);
          }
        }
      } finally {
        if (activeRequestIdRef.current === reqId && !isBackground) {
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
      // Reuse sessions from project if present to avoid extra network request
      if (project?.sessions && project.sessions.length > 0) {
        setSessions(project.sessions);
      } else {
        projectDetailsApiService
          .fetchProjectSessions(projectId)
          .then((data) => setSessions(data || []))
          .catch((err) => console.warn('Could not load sessions:', err));
      }
    } else {
      setQuizzes([]);
      setSessions([]);
      setIsLoading(false);
    }
  }, [projectId, project?.sessions, fetchQuizzes]);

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

    setIsAnyQuizGenerating(hasGeneratingQuizzes);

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

      const targetQuiz = quizzes.find((q) => q.id === quizId);
      if (targetQuiz && (targetQuiz.status === QuizStatus.GENERATING || targetQuiz.status === QuizStatus.PENDING)) {
        return;
      }

      const titleToDisplay = quizTitle ? `"${quizTitle}"` : 'this quiz';
      await confirm({
        title: 'Delete MCQ Quiz',
        message: `Are you sure you want to delete ${titleToDisplay}? All generated practice questions and student performance records will be permanently removed. Paid credits won't be restored.`,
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

  const openDetailsModal = useCallback((quiz: QuizSummary) => {
    setSelectedQuizForDetails(quiz);
    setIsDetailsModalOpen(true);
  }, []);

  const closeDetailsModal = useCallback(() => {
    setSelectedQuizForDetails(null);
    setIsDetailsModalOpen(false);
  }, []);

  const openHardcoreModal = useCallback(() => {
    setIsHardcoreModalOpen(true);
  }, []);

  const closeHardcoreModal = useCallback(() => {
    setIsHardcoreModalOpen(false);
  }, []);

  const handleLaunchHardcore = useCallback(
    (selectedQuizIds: string[]) => {
      if (!projectId) return;
      if (selectedQuizIds && selectedQuizIds.length > 0) {
        router.push(`/sessions/${projectId}/quizzes/hardcore?quizzes=${encodeURIComponent(selectedQuizIds.join(','))}`);
      } else {
        router.push(`/sessions/${projectId}/quizzes/hardcore`);
      }
    },
    [projectId, router]
  );

  const handleExportPdf = useCallback(
    async (quiz: QuizSummary, withAnswers: boolean) => {
      if (!projectId || !quiz?.id) return;
      const totalQ = quiz.total_questions || quiz.max_questions;
      if (!totalQ || totalQ === 0) return;

      try {
        if (withAnswers) {
          const detailsData = await projectDetailsApiService.fetchQuizDetails(projectId, quiz.id);
          QuizPdfExportService.exportQuizPdf({
            quiz: detailsData,
            withAnswers: true,
            projectName: project?.name,
          });
        } else {
          const takeData = await projectDetailsApiService.fetchQuizToTake(projectId, quiz.id);
          QuizPdfExportService.exportQuizPdf({
            quiz: takeData,
            withAnswers: false,
            projectName: project?.name,
          });
        }
      } catch (err) {
        console.error('Failed to export quiz PDF:', err);
      }
    },
    [projectId, project?.name]
  );

  const openTakeModal = useCallback(
    (quizId: string, initialView?: 'take' | 'results') => {
      setIsSolvingId(quizId);
      const query = initialView ? `?view=${initialView}` : '';
      if (projectId) {
        router.push(`/sessions/${projectId}/quizzes/${quizId}${query}`);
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

  const handleRetryQuiz = useCallback(
    async (quizId: string) => {
      if (!projectId) return;
      setIsRetryingId(quizId);
      try {
        await projectDetailsApiService.retryProjectQuiz(projectId, quizId);
        setQuizzes((prev) =>
          prev.map((q) =>
            q.id === quizId
              ? { ...q, status: QuizStatus.GENERATING, error_message: null }
              : q
          )
        );
        setSelectedQuizForDetails((prev) =>
          prev && prev.id === quizId
            ? { ...prev, status: QuizStatus.GENERATING, error_message: null }
            : prev
        );
      } catch (err: unknown) {
        console.error('Error retrying quiz generation:', err);
      } finally {
        setIsRetryingId(null);
      }
    },
    [projectId]
  );

  const handleContinueQuiz = useCallback(
    async (quizId: string) => {
      if (!projectId) return;
      setIsContinuingId(quizId);
      try {
        await projectDetailsApiService.continueProjectQuiz(projectId, quizId);
        setQuizzes((prev) =>
          prev.map((q) =>
            q.id === quizId
              ? { ...q, status: QuizStatus.GENERATING, error_message: null }
              : q
          )
        );
        setSelectedQuizForDetails((prev) =>
          prev && prev.id === quizId
            ? { ...prev, status: QuizStatus.GENERATING, error_message: null }
            : prev
        );
      } catch (err: unknown) {
        console.error('Error continuing quiz generation:', err);
      } finally {
        setIsContinuingId(null);
      }
    },
    [projectId]
  );

  return {
    project,
    quizzes,
    sessions,
    isLoading,
    error,
    selectedQuizForDetails,
    isDetailsModalOpen,
    isHardcoreModalOpen,
    selectedQuizIdForTaking,
    isTakeModalOpen,
    isDeletingId,
    isRetryingId,
    isContinuingId,
    isSolvingId,
    openCreateModal,
    closeCreateModal,
    openDetailsModal,
    closeDetailsModal,
    openHardcoreModal,
    closeHardcoreModal,
    handleLaunchHardcore,
    handleExportPdf,
    openTakeModal,
    closeTakeModal,
    handleDeleteQuiz,
    handleRetryQuiz,
    handleContinueQuiz,
    handleQuizCreated,
    refetchQuizzes: () => fetchQuizzes(false),
  };
}
