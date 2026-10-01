'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import { useProjectDetailsStore } from '../store/projectDetailsStore';
import { useProjectStore } from '@/core/store/projectStore';
import { ProjectDetailsFormatterService } from '../services/project_details_formatter.service';
import { projectDetailsApiService } from '../services/project_details_api.service';
import { uploadProjectDocument } from '@/core/services/project.service';
import {
  QuizDifficulty,
  QuizUploadedDoc,
} from '@/core/interfaces/quiz.interface';
import { calculateQuizCredits, QuizCreditBreakdown } from '@/core/utils/pricingCalculator';
import { useAuthStore } from '@/core/store/authStore';
import { usePaymentStore } from '@/features/payment/store/paymentStore';

const MAX_PROMPT_LENGTH = 1000;
const MIN_QUESTIONS = 10;
const MAX_QUESTIONS = 150;
const DEFAULT_QUESTIONS = 10;
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.md', '.txt'];

export interface QuizSessionOption {
  id: string;
  name: string;
  learning_goal?: string;
  projectName: string;
  displayName: string;
}

export interface UseCreateQuizFormProps {
  onSuccess?: () => void;
}

export function useCreateQuizForm({
  onSuccess,
}: UseCreateQuizFormProps = {}) {
  const project = useProjectDetailsStore((s) => s.project);
  const allProjects = useProjectStore((s) => s.projects);
  const sessionOptions = useProjectDetailsStore((s) => s.sessionOptions);
  const analyzerOptions = useProjectDetailsStore((s) => s.analyzerOptions);
  const fetchOptions = useProjectDetailsStore((s) => s.fetchOptions);
  const isLoadingOptions = useProjectDetailsStore((s) => s.isLoadingOptions);

  useEffect(() => {
    if (!sessionOptions || !analyzerOptions) {
      fetchOptions().catch(() => {});
    }
  }, [sessionOptions, analyzerOptions, fetchOptions]);

  // Wizard Step (1: Details, 2: Filters, 3: Data Sources)
  const [step, setStep] = useState<number>(1);

  // Form State
  const [name, setName] = useState('');
  const [maxQuestions, setMaxQuestions] = useState<number>(DEFAULT_QUESTIONS);
  const [prompt, setPrompt] = useState('');
  const [difficulty, setDifficulty] = useState<string>(QuizDifficulty.MEDIUM);
  const [curriculum, setCurriculum] = useState<string>('');
  const [language, setLanguage] = useState<string>('');
  const [gradeLevel, setGradeLevel] = useState<string>('');

  // Single Session Selection & Search State
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [sessionSearchQuery, setSessionSearchQuery] = useState<string>('');
  const [isSessionDropdownOpen, setIsSessionDropdownOpen] = useState<boolean>(false);
  const [uploadedDocs, setUploadedDocs] = useState<QuizUploadedDoc[]>([]);

  const [fileError, setFileError] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  // Credit calculation & balance check
  const user = useAuthStore((s) => s.user);
  const userCredits = user?.credits ?? 0;
  const isSuperAdmin = user?.role === 'super_admin';

  const costBreakdown: QuizCreditBreakdown = useMemo(() => {
    return calculateQuizCredits(
      maxQuestions || 0,
      Boolean(selectedSessionId),
      uploadedDocs.length > 0
    );
  }, [maxQuestions, selectedSessionId, uploadedDocs.length]);

  const hasSufficientCredits = isSuperAdmin || userCredits >= costBreakdown.totalCredits;

  // Synchronize defaults with project and options
  useEffect(() => {
    if (project) {
      if (!curriculum && project.curriculum) {
        setCurriculum(project.curriculum);
      }
      if (!language && project.language) {
        setLanguage(project.language.toLowerCase());
      }
      if (!gradeLevel && project.grade_level) {
        setGradeLevel(project.grade_level);
      }
    }
  }, [project, curriculum, language, gradeLevel]);

  // Filter options derived from API options
  const difficultyOptions = useMemo(
    () => [
      { value: QuizDifficulty.EASY, label: 'Easy' },
      { value: QuizDifficulty.MEDIUM, label: 'Medium' },
      { value: QuizDifficulty.HARD, label: 'Hard' },
    ],
    []
  );

  const curriculumOptions = useMemo(
    () => ProjectDetailsFormatterService.formatCurriculumOptions(analyzerOptions),
    [analyzerOptions]
  );

  const languageOptions = useMemo(
    () => ProjectDetailsFormatterService.getTutorLanguageOptions(sessionOptions),
    [sessionOptions]
  );

  const gradeLevelOptions = useMemo(
    () =>
      (analyzerOptions?.grade_levels || []).map((g) => ({
        value: g.value || '',
        label: g.label || g.value || '',
      })),
    [analyzerOptions]
  );

  // Available sessions across all user projects with "Project Name / Session Name"
  const availableSessions = useMemo<QuizSessionOption[]>(() => {
    const list: QuizSessionOption[] = [];
    for (const p of allProjects) {
      if (p.sessions && Array.isArray(p.sessions)) {
        for (const s of p.sessions) {
          list.push({
            id: s.id,
            name: s.name,
            learning_goal: s.learning_goal,
            projectName: p.name,
            displayName: `${p.name} / ${s.name}`,
          });
        }
      }
    }
    return list;
  }, [allProjects]);

  // Filtered sessions based on search query
  const filteredSessions = useMemo<QuizSessionOption[]>(() => {
    const q = sessionSearchQuery.trim().toLowerCase();
    if (!q) return availableSessions;
    return availableSessions.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.projectName.toLowerCase().includes(q) ||
        (s.learning_goal && s.learning_goal.toLowerCase().includes(q))
    );
  }, [availableSessions, sessionSearchQuery]);

  // Currently selected session object
  const selectedSession = useMemo<QuizSessionOption | undefined>(() => {
    if (!selectedSessionId) return undefined;
    return availableSessions.find((s) => s.id === selectedSessionId);
  }, [availableSessions, selectedSessionId]);

  // Single session toggle & selection
  const selectSession = useCallback((sessionId: string) => {
    setSelectedSessionId((prev) => (prev === sessionId ? null : sessionId));
    setIsSessionDropdownOpen(false);
  }, []);

  const clearSelectedSession = useCallback(() => {
    setSelectedSessionId(null);
  }, []);

  // Format bytes helper
  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // File validation & upload handler (Strictly 1 document maximum)
  const processFiles = useCallback((files: FileList | File[]) => {
    setFileError(null);
    if (!files || files.length === 0) return;

    if (files.length > 1) {
      setFileError('Only 1 document can be attached for quiz grounding. Selected the first file.');
    }

    const file = files[0];
    const ext = '.' + file.name.split('.').pop()?.toLowerCase();

    // Check extension
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setFileError(`Unsupported format: ${file.name}. Allowed: PDF, Word, Markdown, Text.`);
      return;
    }

    // Check size
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setFileError(`File "${file.name}" exceeds the maximum limit of 10MB.`);
      return;
    }

    const singleDoc: QuizUploadedDoc = {
      id: `doc-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      name: file.name,
      size: file.size,
      type: ext,
      formattedSize: formatFileSize(file.size),
      file,
    };

    // Strictly replace with the single uploaded document
    setUploadedDocs([singleDoc]);
  }, []);

  const removeDoc = useCallback((id: string) => {
    setUploadedDocs((prev) => prev.filter((doc) => doc.id !== id));
  }, []);

  // Handle max questions text/numeric input change with real-time clamping up to 200
  const handleMaxQuestionsChange = useCallback((val: string | number) => {
    if (val === '' || val === null || val === undefined) {
      setMaxQuestions(0);
      setFormErrors((prev) => ({
        ...prev,
        maxQuestions: `Please enter a question count between ${MIN_QUESTIONS} and ${MAX_QUESTIONS}`,
      }));
      return;
    }

    const cleanStr = typeof val === 'string' ? val.replace(/\D/g, '') : String(val);
    if (!cleanStr) {
      setMaxQuestions(0);
      setFormErrors((prev) => ({
        ...prev,
        maxQuestions: `Please enter a question count between ${MIN_QUESTIONS} and ${MAX_QUESTIONS}`,
      }));
      return;
    }

    const parsed = parseInt(cleanStr, 10);
    if (isNaN(parsed)) {
      setMaxQuestions(0);
      return;
    }

    // Automatically clamp maximum to 200 so user can never type a number higher than 200
    const clamped = Math.min(parsed, MAX_QUESTIONS);
    setMaxQuestions(clamped);

    // Provide immediate real-time feedback if below minimum
    if (clamped < MIN_QUESTIONS) {
      setFormErrors((prev) => ({
        ...prev,
        maxQuestions: `Minimum is ${MIN_QUESTIONS} questions (current: ${clamped})`,
      }));
    } else {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next.maxQuestions;
        return next;
      });
    }
  }, []);

  // On blur, ensure value is clamped to minimum 10 if empty or less than 10
  const handleMaxQuestionsBlur = useCallback(() => {
    setMaxQuestions((prev) => {
      if (!prev || prev < MIN_QUESTIONS) {
        return MIN_QUESTIONS;
      }
      if (prev > MAX_QUESTIONS) {
        return MAX_QUESTIONS;
      }
      return prev;
    });
    setFormErrors((prev) => {
      const next = { ...prev };
      delete next.maxQuestions;
      return next;
    });
  }, []);

  // Stepper increment/decrement
  const incrementQuestions = useCallback((delta: number = 5) => {
    setMaxQuestions((prev) => {
      const base = prev || MIN_QUESTIONS;
      return Math.min(MAX_QUESTIONS, Math.max(MIN_QUESTIONS, base + delta));
    });
    setFormErrors((prev) => {
      const next = { ...prev };
      delete next.maxQuestions;
      return next;
    });
  }, []);

  const decrementQuestions = useCallback((delta: number = 5) => {
    setMaxQuestions((prev) => {
      const base = prev || MIN_QUESTIONS;
      return Math.max(MIN_QUESTIONS, base - delta);
    });
    setFormErrors((prev) => {
      const next = { ...prev };
      delete next.maxQuestions;
      return next;
    });
  }, []);

  // Validate Step 1
  const validateStep1 = useCallback((): boolean => {
    const errors: Record<string, string> = {};
    if (!name.trim()) {
      errors.name = 'Quiz title is required';
    }
    if (
      typeof maxQuestions !== 'number' ||
      isNaN(maxQuestions) ||
      maxQuestions < MIN_QUESTIONS ||
      maxQuestions > MAX_QUESTIONS
    ) {
      errors.maxQuestions = `Please enter a question count between ${MIN_QUESTIONS} and ${MAX_QUESTIONS}`;
    }
    if (!prompt.trim()) {
      errors.prompt = 'Quiz prompt/focus topic is required';
    } else if (prompt.length > MAX_PROMPT_LENGTH) {
      errors.prompt = `Prompt must be at most ${MAX_PROMPT_LENGTH} characters`;
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }, [name, maxQuestions, prompt]);

  // Validate Step 2
  const validateStep2 = useCallback((): boolean => {
    const errors: Record<string, string> = {};
    if (!difficulty) {
      errors.difficulty = 'Difficulty is required';
    }
    if (!curriculum) {
      errors.curriculum = 'Curriculum is required';
    }
    if (!language) {
      errors.language = 'Language is required';
    }
    if (!gradeLevel) {
      errors.gradeLevel = 'Grade level is required';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }, [difficulty, curriculum, language, gradeLevel]);

  // Step Transitions
  const nextStep = useCallback(() => {
    if (step === 1) {
      if (validateStep1()) setStep(2);
    } else if (step === 2) {
      if (validateStep2()) setStep(3);
    }
  }, [step, validateStep1, validateStep2]);

  const prevStep = useCallback(() => {
    setStep((prev) => Math.max(1, prev - 1));
    setFormErrors({});
  }, []);

  // Form Submit Handler (Connected to backend API)
  const handleSubmit = useCallback(
    async (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      // Ensure submission only occurs when user is on Step 3
      if (step < 3) {
        nextStep();
        return;
      }
      if (!validateStep1() || !validateStep2()) return;
      if (!project?.id) return;

      if (!hasSufficientCredits) {
        setFormErrors((prev) => ({
          ...prev,
          submit: `Insufficient credits. You need ${costBreakdown.totalCredits} credits to generate this quiz (balance: ${userCredits}).`,
        }));
        return;
      }

      setIsSubmitting(true);
      try {
        // 1. Upload any attached documents first
        const uploadedDocIds: string[] = [];
        for (const doc of uploadedDocs) {
          if (doc.file) {
            try {
              const uploaded = await uploadProjectDocument(doc.file, project.id);
              if (uploaded && uploaded.id) {
                uploadedDocIds.push(uploaded.id);
              }
            } catch (uploadErr) {
              console.warn('[CreateQuiz] Failed to upload attached doc:', doc.name, uploadErr);
            }
          }
        }

        // 2. Create the MCQ Quiz record in backend (triggers background async generation)
        await projectDetailsApiService.createProjectQuiz(project.id, {
          name: name.trim(),
          prompt: prompt.trim(),
          max_questions: maxQuestions,
          difficulty,
          curriculum: curriculum || null,
          language: language || null,
          grade_level: gradeLevel || null,
          session_id: selectedSessionId || null,
          document_ids: uploadedDocIds.length > 0 ? uploadedDocIds : null,
        });

        // 3. Immediately reflect deducted credits in payment store and auth store
        const paymentStore = usePaymentStore.getState();
        const currentCredits = paymentStore.funds?.credits ?? useAuthStore.getState().user?.credits ?? 0;
        paymentStore.updateCredits(Math.max(0, currentCredits - costBreakdown.totalCredits));
        paymentStore.fetchFunds(true).catch(() => {});
        useAuthStore.getState().fetchUser().catch(() => {});

        if (onSuccess) {
          onSuccess();
        }
      } catch (err: unknown) {
        console.error('[CreateQuiz] Error submitting quiz:', err);
        setFormErrors((prev) => ({
          ...prev,
          submit: err instanceof Error ? err.message : 'Failed to generate quiz',
        }));
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      step,
      nextStep,
      validateStep1,
      validateStep2,
      project?.id,
      hasSufficientCredits,
      costBreakdown.totalCredits,
      userCredits,
      uploadedDocs,
      name,
      prompt,
      maxQuestions,
      difficulty,
      curriculum,
      language,
      gradeLevel,
      selectedSessionId,
      onSuccess,
    ]
  );

  return {
    step,
    setStep,
    nextStep,
    prevStep,
    name,
    setName,
    maxQuestions,
    setMaxQuestions,
    handleMaxQuestionsChange,
    handleMaxQuestionsBlur,
    incrementQuestions,
    decrementQuestions,
    minQuestions: MIN_QUESTIONS,
    maxQuestionsLimit: MAX_QUESTIONS,
    prompt,
    setPrompt,
    maxPromptLength: MAX_PROMPT_LENGTH,
    promptLength: prompt.length,
    difficulty,
    setDifficulty,
    curriculum,
    setCurriculum,
    language,
    setLanguage,
    gradeLevel,
    setGradeLevel,
    difficultyOptions,
    curriculumOptions,
    languageOptions,
    gradeLevelOptions,
    availableSessions,
    filteredSessions,
    selectedSessionId,
    selectedSession,
    sessionSearchQuery,
    setSessionSearchQuery,
    isSessionDropdownOpen,
    setIsSessionDropdownOpen,
    selectSession,
    clearSelectedSession,
    uploadedDocs,
    processFiles,
    removeDoc,
    fileError,
    formErrors,
    isSubmitting,
    isLoadingOptions,
    isDragOver,
    setIsDragOver,
    costBreakdown,
    userCredits,
    hasSufficientCredits,
    handleSubmit,
  };
}
