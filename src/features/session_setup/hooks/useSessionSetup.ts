import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PriorKnowledgeLevel, TutorLanguage, TutorPersona } from '@/core/interfaces/session.interface';
import { SessionOptions } from '@/core/interfaces/session-ui.interface';
import { sessionSetupApiService } from '../services/session_setup_api.service';
import { SessionSetupPayloadService } from '../services/session_setup_payload.service';
import { showAlert } from '@/core/shared/alert';
import { useConfirm } from '@/core/contexts/ConfirmDialogContext';
import { Session } from '@/core/interfaces/session.interface';

export const useSessionSetup = (initialSession?: Session | null, _onSuccess?: (session: any) => void) => {
  const router = useRouter();
  const { confirm } = useConfirm();
  
  const [name, setName] = useState(initialSession?.name || '');
  const [learningGoal, setLearningGoal] = useState(initialSession?.learning_goal || '');
  const [priorKnowledge, setPriorKnowledge] = useState<PriorKnowledgeLevel>(initialSession?.prior_knowledge || PriorKnowledgeLevel.BEGINNER);
  const [language, setLanguage] = useState<TutorLanguage>(initialSession?.language || TutorLanguage.ENGLISH);
  const [persona, setPersona] = useState<TutorPersona>(initialSession?.tutor_persona || TutorPersona.ENCOURAGING);
  const [maxTimeMinutes, setMaxTimeMinutes] = useState(initialSession?.max_time_minutes || 15);
  
  const [documents, setDocuments] = useState<any[]>(initialSession?.documents || []);
  const [isLoading, setIsLoading] = useState(false);
  
  const [options, setOptions] = useState<SessionOptions | undefined>();

  useEffect(() => {
    sessionSetupApiService.fetchSessionOptions()
      .then((data) => setOptions(data))
      .catch((err) => console.error("Failed to load session options:", err));
  }, []);

  const addDocument = (doc: any) => {
    setDocuments((prev) => [...prev, doc]);
  };

  const removeDocument = async (index: number) => {
    const docToDelete = documents[index];
    if (docToDelete && docToDelete.id) {
      try {
        await sessionSetupApiService.deleteDocument(docToDelete.id);
      } catch (error) {
        // The interceptor handles the alert, we just stop the UI from deleting it if it failed.
        return;
      }
    }
    setDocuments((prev) => prev.filter((_, i) => i !== index));
  };

  const saveSessionSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showAlert.error('Session name is required.');
      return;
    }

    if (!initialSession) {
      const confirmed = await confirm({
        title: 'Create Session',
        message: 'Note: Session settings (Persona, Language, Prior Knowledge, Max Time) cannot be changed after creation. Are you sure you want to proceed?',
        confirmText: 'Create Session',
      });
      if (!confirmed) return;
    }

    setIsLoading(true);

    try {
      let session;
      if (initialSession) {
        const payload = SessionSetupPayloadService.buildUpdatePayload({ name, learningGoal, documents });
        session = await sessionSetupApiService.updateSession(initialSession.id, payload);
        router.push(`/classroom/${session.id}`);
      } else {
        const payload = SessionSetupPayloadService.buildCreatePayload({
          name,
          learningGoal,
          documents,
          priorKnowledge,
          language,
          persona,
          maxTimeMinutes,
        });
        session = await sessionSetupApiService.createSession(payload);
        showAlert.success('Session created successfully!');
        router.push('/');
      }
    } catch (_err: any) {
      // The interceptor already handles showing the alert for the backend error
    } finally {
      setIsLoading(false);
    }
  };

  return {
    state: {
      name,
      learningGoal,
      priorKnowledge,
      language,
      persona,
      maxTimeMinutes,
      documents,
      isLoading,
      options,
    },
    actions: {
      setName,
      setLearningGoal,
      setPriorKnowledge,
      setLanguage,
      setPersona,
      setMaxTimeMinutes,
      addDocument,
      removeDocument,
      saveSessionSettings,
    },
  };
};
