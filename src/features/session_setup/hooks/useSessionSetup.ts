import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PriorKnowledgeLevel, TutorLanguage, TutorPersona, Project } from '@/core/interfaces/session.interface';
import { SessionOptions } from '@/core/interfaces/session-ui.interface';
import { sessionSetupApiService } from '../services/session_setup_api.service';
import { createProject } from '@/core/services/project.service';
import { showAlert } from '@/core/shared/alert';

export const useSessionSetup = (initialSession?: Project | null, _onClose?: () => void) => {
  const router = useRouter();

  // Step Wizard State
  const [step, setStep] = useState(1);

  const [name, setName] = useState(initialSession?.name || '');
  const [priorKnowledge, setPriorKnowledge] = useState<PriorKnowledgeLevel>(
    initialSession?.prior_knowledge || PriorKnowledgeLevel.BEGINNER
  );
  const [language, setLanguage] = useState<TutorLanguage>(
    initialSession?.language || TutorLanguage.ENGLISH
  );
  const [persona, setPersona] = useState<TutorPersona>(
    initialSession?.tutor_persona || TutorPersona.ENCOURAGING
  );

  // Scoping fields manually filled by user
  const [subject, setSubject] = useState<string>('');
  const [gradeLevel, setGradeLevel] = useState<string>('');
  const [curriculum, setCurriculum] = useState<string>('');

  const [isLoading, setIsLoading] = useState(false);
  const [options, setOptions] = useState<SessionOptions | undefined>();

  useEffect(() => {
    sessionSetupApiService.fetchSessionOptions()
      .then((data) => {
        setOptions(data);
        if (data.grade_levels && data.grade_levels.length > 0) {
          const item = data.grade_levels[0];
          setGradeLevel(typeof item === 'string' ? item : item.value);
        }
        if (data.curriculums && data.curriculums.length > 0) {
          const item = data.curriculums[0];
          setCurriculum(typeof item === 'string' ? item : item.value);
        }
      })
      .catch((err) => console.error('Failed to load options:', err));
  }, []);

  const nextStep = () => {
    if (step === 1) {
      if (!name.trim()) {
        showAlert.error('Project name is required.');
        return;
      }
      if (!subject.trim()) {
        showAlert.error('Subject is required.');
        return;
      }
    }
    setStep((prev) => prev + 1);
  };

  const prevStep = () => {
    setStep((prev) => Math.max(1, prev - 1));
  };

  const saveSessionSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showAlert.error('Project name is required.');
      return;
    }

    setIsLoading(true);

    try {
      const payload = {
        name: name.trim(),
        prior_knowledge: priorKnowledge,
        language: language,
        tutor_persona: persona,
        subject: subject.trim(),
        grade_level: gradeLevel,
        curriculum: curriculum,
      };

      const project = await createProject(payload);
      showAlert.success('Project created successfully!');
      router.push(`/sessions/${project.id}/options`);
    } catch (err: unknown) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    state: {
      step,
      name,
      priorKnowledge,
      language,
      persona,
      subject,
      gradeLevel,
      curriculum,
      isLoading,
      options,
    },
    actions: {
      setStep,
      setName,
      setPriorKnowledge,
      setLanguage,
      setPersona,
      setSubject,
      setGradeLevel,
      setCurriculum,
      nextStep,
      prevStep,
      saveSessionSettings,
    },
  };
};
