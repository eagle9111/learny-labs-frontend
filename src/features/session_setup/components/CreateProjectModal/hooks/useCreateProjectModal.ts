import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  PriorKnowledgeLevel,
  TutorLanguage,
  TutorPersona,
} from '@/core/interfaces/session.interface';
import { SessionOptions } from '@/core/interfaces/session-ui.interface';
import { sessionSetupApiService } from '@/features/session_setup/services/session_setup_api.service';
import { createProject } from '@/core/services/project.service';
import { useProjectStore } from '@/core/store/projectStore';
import { getProjectSlug } from '@/core/utils/slug';
import { showAlert } from '@/core/shared/alert';
import { useTokenBudget } from '@/core/hooks/useTokenBudget';
import { validateSafeText } from '@/core/utils/sanitizer';

export const useCreateProjectModal = (onClose?: () => void) => {
  const router = useRouter();
  const { isLocked } = useTokenBudget();
  const fetchProjects = useProjectStore((state) => state.fetchProjects);
  const setActiveProject = useProjectStore((state) => state.setActiveProject);
  const closeGlobalModal = useProjectStore(
    (state) => state.closeCreateProjectModal
  );

  // Step Wizard State
  const [step, setStep] = useState(1);

  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [priorKnowledge, setPriorKnowledge] = useState<PriorKnowledgeLevel>(
    PriorKnowledgeLevel.BEGINNER
  );
  const [language, setLanguage] = useState<TutorLanguage>(TutorLanguage.ENGLISH);
  const [persona, setPersona] = useState<TutorPersona>(TutorPersona.ENCOURAGING);
  const [gradeLevel, setGradeLevel] = useState<string>('');
  const [curriculum, setCurriculum] = useState<string>('');

  const [isLoading, setIsLoading] = useState(false);
  const isSubmittingRef = useRef(false);
  const [options, setOptions] = useState<SessionOptions | undefined>();
  const [isLoadingOptions, setIsLoadingOptions] = useState(true);

  useEffect(() => {
    setIsLoadingOptions(true);
    sessionSetupApiService
      .fetchSessionOptions()
      .then((data) => {
        setOptions(data);
        if (data.grade_levels && data.grade_levels.length > 0) {
          const item = data.grade_levels[0];
          setGradeLevel(typeof item === 'string' ? item : item.value);
        }
        if (data.curriculums && data.curriculums.length > 0) {
          const validCurriculums = data.curriculums.filter((item) => {
            const code = (typeof item === 'string' ? item : item.value || item.code || '').toLowerCase();
            const label = (typeof item === 'string' ? item : item.label || '').toLowerCase();
            return code !== 'il' && code !== 'isr' && !label.includes('israel');
          });
          if (validCurriculums.length > 0) {
            const item = validCurriculums[0];
            setCurriculum(typeof item === 'string' ? item : item.value);
          }
        }
      })
      .catch((err) => console.error('Failed to load session options:', err))
      .finally(() => setIsLoadingOptions(false));
  }, []);

  const resetForm = useCallback(() => {
    setStep(1);
    setName('');
    setSubject('');
    setPriorKnowledge(PriorKnowledgeLevel.BEGINNER);
    setLanguage(TutorLanguage.ENGLISH);
    setPersona(TutorPersona.ENCOURAGING);
    setIsLoading(false);
  }, []);

  const handleClose = useCallback(() => {
    resetForm();
    if (onClose) {
      onClose();
    } else {
      closeGlobalModal();
    }
  }, [resetForm, onClose, closeGlobalModal]);

  const validateStep1 = useCallback((): boolean => {
    const nameValidation = validateSafeText(name, 'Project name', 100);
    if (!nameValidation.isValid) {
      showAlert.error(nameValidation.error || 'Project name is required.');
      return false;
    }
    const subjectValidation = validateSafeText(subject, 'Subject', 100);
    if (!subjectValidation.isValid) {
      showAlert.error(subjectValidation.error || 'Subject is required.');
      return false;
    }
    return true;
  }, [name, subject]);

  const nextStep = useCallback(() => {
    if (step === 1) {
      if (!validateStep1()) return;
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    }
  }, [step, validateStep1]);

  const prevStep = useCallback(() => {
    setStep((prev) => Math.max(1, prev - 1));
  }, []);

  const handleSubmit = useCallback(
    async (e?: React.FormEvent) => {
      if (e) {
        e.preventDefault();
      }

      // Guard: strictly only proceed if on step 3
      if (step !== 3) {
        return;
      }

      if (!validateStep1()) {
        setStep(1);
        return;
      }

      if (isLocked) {
        showAlert.error('Daily token credit limit reached.');
        return;
      }

      if (isLoading || isSubmittingRef.current) {
        return;
      }
      isSubmittingRef.current = true;
      setIsLoading(true);

      try {
        const nameValidation = validateSafeText(name, 'Project name', 100);
        const subjectValidation = validateSafeText(subject, 'Subject', 100);

        const payload = {
          name: nameValidation.cleanedText,
          prior_knowledge: priorKnowledge,
          language,
          tutor_persona: persona,
          subject: subjectValidation.cleanedText,
          grade_level: gradeLevel,
          curriculum,
        };

        const project = await createProject(payload);
        showAlert.success('Project created successfully!');

        // Refresh global store & select newly created project
        await fetchProjects();
        setActiveProject(project);

        handleClose();

        // Navigate directly to the new project dashboard
        const slug = getProjectSlug(project);
        router.push(`/sessions/${slug}`);
      } catch (err: unknown) {
        console.error('Failed to create project:', err);
        showAlert.error('Failed to create project. Please try again.');
      } finally {
        isSubmittingRef.current = false;
        setIsLoading(false);
      }
    },
    [
      step,
      validateStep1,
      name,
      priorKnowledge,
      language,
      persona,
      subject,
      gradeLevel,
      curriculum,
      isLocked,
      fetchProjects,
      setActiveProject,
      handleClose,
      router,
    ]
  );

  return {
    state: {
      step,
      name,
      subject,
      priorKnowledge,
      language,
      persona,
      gradeLevel,
      curriculum,
      isLoading,
      isLoadingOptions,
      isLocked,
      options,
    },
    actions: {
      setName,
      setSubject,
      setPriorKnowledge,
      setLanguage,
      setPersona,
      setGradeLevel,
      setCurriculum,
      nextStep,
      prevStep,
      handleSubmit,
      handleClose,
    },
  };
};
