import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { AIState, ConnectionStatus, TranscriptMessage } from '../interfaces/classroom.interface';
import { classroomService } from '../services/classroom.service';
import { audioRecorderService } from '../services/audio_recorder.service';
import { audioPlayerService } from '../services/audio_player.service';
import { useClassroomTimer } from './useClassroomTimer';
import { useClassroomTranscripts } from './useClassroomTranscripts';
import { useBoardGrid } from './useBoardGrid';
import { useAutoPause } from './useAutoPause';
import { useClassroomLiveSession } from './useClassroomLiveSession';
import { useWhisperSTT } from './useWhisperSTT';
import { WhisperModelStatus } from '../services/stt/whisper_stt.service';
import { classroomApiService } from '../services/classroom_api.service';
import { ClassroomTranscriptProcessorService } from '../services/classroom_transcript_processor.service';
import { micMuteToolService } from '../services/tools/mic_mute_tool.service';
import { aiVoiceMuteToolService } from '../services/tools/ai_voice_mute_tool.service';
import { sessionEndToolService } from '../services/tools/session_end_tool.service';
import { aiCutoffToolService } from '../services/tools/ai_cutoff_tool.service';
import { useTokenBudget } from '@/core/hooks/useTokenBudget';
import { useActiveQuestion } from './useActiveQuestion';

export const useClassroom = (sessionId: string) => {
  const router = useRouter();
  const whisperSTT = useWhisperSTT();
  const [aiState, setAiStateState] = useState<AIState>(AIState.SETUP);
  const aiStateRef = useRef<AIState>(AIState.SETUP);
  const setAiState = useCallback((state: AIState | ((prev: AIState) => AIState)) => {
    setAiStateState((prev) => {
      const next = typeof state === 'function' ? state(prev) : state;
      aiStateRef.current = next;
      return next;
    });
  }, []);
  const [isMuted, setIsMuted] = useState(false);
  const [isAiMuted, setIsAiMuted] = useState(false);
  const [isDocsOpen, setIsDocsOpen] = useState(false);
  const [isTranscriptOpen, setIsTranscriptOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [status, setStatus] = useState<ConnectionStatus>('disconnected');
  const [initialTranscriptCheckDone, setInitialTranscriptCheckDone] = useState(false);
  const [hasPastTranscripts, setHasPastTranscripts] = useState(false);
  const hasSentInitialGreeting = useRef(false);
  const [isUserSpeaking, setIsUserSpeaking] = useState(false);
  const { isLocked, resetCountdownFormatted } = useTokenBudget();
  const [isTokenLimitExceeded, setIsTokenLimitExceeded] = useState(false);

  useEffect(() => {
    if (isLocked) {
      setIsTokenLimitExceeded(true);
    }
  }, [isLocked]);

  useEffect(() => {
    const unsubscribe = classroomService.subscribeTokenLimit(() => {
      setIsTokenLimitExceeded(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubscribe = audioRecorderService.subscribeSpeechState((speaking) => {
      setIsUserSpeaking(speaking);
    });
    return () => {
      unsubscribe();
    };
  }, []);

  const [micPermissionNeeded, setMicPermissionNeeded] = useState<boolean>(false);

  useEffect(() => {
    const unsubscribe = audioRecorderService.subscribeMicPermissionState((needed) => {
      setMicPermissionNeeded(needed);
    });
    return () => {
      unsubscribe();
    };
  }, []);

  const [pipelineStepLabel, setPipelineStepLabel] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = classroomService.subscribePipelineLog((data) => {
      if (data.step === 'turn_complete' || data.step === 'pipeline_end') {
        setPipelineStepLabel(null);
      } else if (data.label) {
        setPipelineStepLabel(data.label);
      }
    });
    return () => unsubscribe();
  }, []);

  const { gridItems, addBoardItem, removeBoardItem, clearBoard } = useBoardGrid();

  const {
    transcripts,
    setTranscripts,
    isAiTurnActiveRef,
    parseBoardAndCleanText
  } = useClassroomTranscripts();

  const { activeQuestion, isAiSpeaking } = useActiveQuestion(transcripts, aiState);

  const handleTimeLimitReached = useCallback(() => {
    audioRecorderService.stop();
    audioPlayerService.destroy();
    classroomService.cleanup();
    setStatus('completed');
  }, []);

  const [sessionPaused, setSessionPaused] = useState<boolean>(false);

  const {
    documents,
    maxTimeMinutes,
    timeConsumedSeconds,
    isCompleted,
    isLoaded,
    sessionName,
    projectId,
    gradeLevel,
    sessionLanguage,
    sessionLanguageCode,
    pingTimeoutSeconds,
    sessionTimeoutSeconds,
    vadInterruptionEnabled,
    fetchDocuments,
    addDocument,
    removeDocument
  } = useClassroomTimer({
    sessionId,
    aiState,
    status,
    isPaused: sessionPaused,
    onMaxTimeReached: handleTimeLimitReached
  });

  const {
    isPaused,
    idleWarningTime,
    resumeSession,
    onStayActive
  } = useAutoPause({
    sessionId,
    aiState,
    isCompleted,
    transcripts,
    pingTimeoutSeconds,
    sessionTimeoutSeconds,
    onPauseChange: setSessionPaused
  });

  const endSession = useCallback(() => {
    sessionEndToolService.execute(router, sessionId, projectId);
  }, [projectId, router, sessionId]);

  // Cleanly close connection & complete session when navigating back with device (hardware back / gesture / browser back)
  useEffect(() => {
    const handleDeviceBack = () => {
      classroomApiService.completeSession(sessionId).catch(console.error);
      audioRecorderService.stop();
      audioPlayerService.cleanup();
      classroomService.cleanup();
    };

    window.addEventListener('popstate', handleDeviceBack);

    return () => {
      window.removeEventListener('popstate', handleDeviceBack);
      handleDeviceBack();
    };
  }, [sessionId]);

  // Load past transcripts and board notes from DB on mount
  useEffect(() => {
    classroomApiService.fetchSessionTranscripts(sessionId)
      .then((data) => {
        const grouped = ClassroomTranscriptProcessorService.groupSessionTranscripts(data);
        if (grouped.length > 0) {
          setTranscripts(grouped);
          setHasPastTranscripts(true);
        } else {
          setHasPastTranscripts(false);
        }
        setInitialTranscriptCheckDone(true);
      })
      .catch((err) => {
        console.error('Failed to load past session transcripts:', err);
        setInitialTranscriptCheckDone(true);
      });

    classroomApiService.fetchSessionActiveBoardItems(sessionId)
      .then((items) => {
        if (Array.isArray(items)) {
          // Clear board just in case, though it should be empty on mount
          clearBoard();
          items.forEach((item) => {
            addBoardItem(item.content, item.content_type, item.priority, item.title, item.description, undefined, undefined, item.id);
          });
        }
      })
      .catch((err) => {
        console.error('Failed to load active board items:', err);
      });
  }, [sessionId, setTranscripts, addBoardItem, clearBoard]);

  useEffect(() => {
    if (isLoaded && initialTranscriptCheckDone && status === 'connected' && !hasSentInitialGreeting.current) {
      hasSentInitialGreeting.current = true;
      if (hasPastTranscripts) {
        // Learny Labs Tutor proactively resumes and speaks its greeting turn!
        classroomService.sendUserText("[SESSION_RESUME: Welcome the student back warmly as Learny Labs Tutor in the language specified in your context, briefly recap where we left off, and ask how they want to proceed today]");
      } else {
        // Brand new session: Learny Labs Tutor proactively initiates the greeting and lesson setup!
        classroomService.sendUserText("[SESSION_START: Introduce yourself warmly as Learny Labs Tutor in the language specified in your context, welcome the student, state today's lesson goal, set up an initial welcoming note on the board, and ask an opening question]");
      }
    }
  }, [isLoaded, initialTranscriptCheckDone, status, hasPastTranscripts]);

  const { pingMs } = useClassroomLiveSession({
    sessionId,
    isLoaded,
    isCompleted,
    isPaused,
    sessionLanguageCode,
    aiStateRef,
    setAiState,
    setTranscripts,
    isAiTurnActiveRef,
    parseBoardAndCleanText,
    clearBoard,
    removeBoardItem,
    addBoardItem,
    setStatus,
    vadInterruptionEnabled,
    onFinalSpeechText: (textToSend) => {
      if (sendUserMessageRef.current) {
        sendUserMessageRef.current(textToSend);
      }
    }
  });

  useEffect(() => {
    audioRecorderService.setMuted(isMuted);
  }, [isMuted]);

  const toggleMute = async () => {
    // On desktop: Whisper is the MAIN voice engine. Require Whisper to be ready.
    // On mobile: Local native WebSpeech is the fallback, so mobile does not block on Whisper.
    const isMobile = audioRecorderService.getIsMobileDevice();
    const needsWhisperSetup = !isMobile && !whisperSTT.isReady;
    if (needsWhisperSetup) {
      whisperSTT.openModal();
      return;
    }

    if (micPermissionNeeded || !audioRecorderService.getIsRecording()) {
      const granted = await audioRecorderService.requestPermissionAndStart();
      if (granted) {
        setIsMuted(false);
      } else {
        const secureStatus = audioRecorderService.getSecureContextStatus();
        if (!secureStatus.isSecure && !secureStatus.isLocalhost) {
          alert(
            `Microphone Blocked: Insecure HTTP Context on Mobile.\n\n` +
            `Mobile browsers (iOS Safari & Android Chrome) strictly block microphone access on HTTP (${secureStatus.origin}).\n\n` +
            `Testing Fix for Chrome on Android:\n` +
            `1. Open chrome://flags/#unsafely-treat-insecure-origin-as-secure\n` +
            `2. Add "${secureStatus.origin}" and set to Enabled\n` +
            `3. Relaunch Chrome\n\n` +
            `Or run your dev server with HTTPS (e.g. npm run dev -- --experimental-https or ngrok).`
          );
        } else {
          alert("Microphone access was denied or not found. Please check your browser microphone permissions in settings.");
        }
      }
      return;
    }

    if (!isMuted) {
      audioRecorderService.finalizeUserSpeechTurn();
    }
    setIsMuted((prev) => micMuteToolService.execute(prev));
  };

  const finalizeUserSpeech = useCallback(() => {
    audioRecorderService.finalizeUserSpeechTurn();
  }, []);

  const requestMicPermission = async () => {
    const granted = await audioRecorderService.requestPermissionAndStart();
    if (granted) {
      setIsMuted(false);
    } else {
      const secureStatus = audioRecorderService.getSecureContextStatus();
      if (!secureStatus.isSecure && !secureStatus.isLocalhost) {
        alert(
          `Microphone Blocked: Insecure HTTP Context on Mobile.\n\n` +
          `Mobile browsers (iOS Safari & Android Chrome) strictly block microphone access on HTTP (${secureStatus.origin}).\n\n` +
          `Testing Fix for Chrome on Android:\n` +
          `1. Open chrome://flags/#unsafely-treat-insecure-origin-as-secure\n` +
          `2. Add "${secureStatus.origin}" and set to Enabled\n` +
          `3. Relaunch Chrome\n\n` +
          `Or run your dev server with HTTPS (e.g. npm run dev -- --experimental-https or ngrok).`
        );
      }
    }
    return granted;
  };

  const toggleAiMute = () => {
    setIsAiMuted((prev) => aiVoiceMuteToolService.execute(prev));
  };

  const toggleDocs = async () => {
    if (!isDocsOpen) {
      const success = await fetchDocuments();
      if (!success) return; // Block opening the drawer if rate limited or failed
    }
    setIsDocsOpen((prev) => !prev);
  };
  const toggleTranscript = () => setIsTranscriptOpen((prev) => !prev);
  const toggleHelp = () => setIsHelpOpen((prev) => !prev);

  const clearTranscripts = useCallback(() => {
    setTranscripts([]);
    classroomApiService.clearSessionTranscripts(sessionId).catch(console.error);
  }, [sessionId, setTranscripts]);

  const interruptAi = useCallback(() => {
    aiCutoffToolService.execute();
    aiStateRef.current = AIState.LISTENING;
    setAiState(AIState.LISTENING);
  }, [setAiState]);

  const sendUserMessage = (text: string) => {
    if (!text.trim()) return;

    if (aiStateRef.current === AIState.SPEAKING || audioPlayerService.getIsPlaying()) {
      audioPlayerService.stopAndClear();
      classroomService.interruptCurrentResponse();
    }

    aiStateRef.current = AIState.THINKING;
    setAiState(AIState.THINKING);
    setPipelineStepLabel('Learny Labs Tutor is thinking...');

    const userMsg: TranscriptMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      messageType: 'conversation'
    };

    setTranscripts((prev) => {
      const filtered = prev.filter((msg) => msg.id !== 'user-interim');
      return [...filtered, userMsg];
    });
    classroomService.sendUserText(text);
  };
  
  // This ref is read by useClassroomLiveSession when final text is recorded
  const sendUserMessageRef = useRef(sendUserMessage);
  sendUserMessageRef.current = sendUserMessage;

  const viewSessionReport = useCallback(() => {
    classroomApiService.completeSession(sessionId).catch(console.error);
    audioRecorderService.stop();
    audioPlayerService.cleanup();
    classroomService.cleanup();
    if (projectId) {
      router.push(`/sessions/${projectId}/reports?session_id=${sessionId}`);
    } else {
      router.push('/');
    }
  }, [projectId, router, sessionId]);

  const handleExitTokenLimit = useCallback(() => {
    audioRecorderService.stop();
    audioPlayerService.destroy();
    classroomService.cleanup();
    if (projectId) {
      router.push(`/sessions/${projectId}`);
    } else {
      router.push('/');
    }
  }, [projectId, router]);

  const interimMessage = transcripts.find((t) => t.id === 'user-interim' || t.isInterim);
  const interimTranscript = interimMessage?.text?.trim() || '';

  return {
    state: {
      aiState,
      isMuted,
      isAiMuted,
      documents,
      isDocsOpen,
      isTranscriptOpen,
      isHelpOpen,
      transcripts,
      interimTranscript,
      gridItems,
      activeQuestion,
      isAiSpeaking,
      pipelineStepLabel,
      status,
      pingMs,
      isPaused,
      isCompleted,
      isTokenLimitExceeded,
      resetCountdownFormatted,
      sessionName,
      projectId,
      gradeLevel,
      maxTimeMinutes,
      timeConsumedSeconds,
      idleWarningTime,
      isSpeechSupported: audioRecorderService.isSpeechSupported(),
      isUserSpeaking,
      micPermissionNeeded,
      isWhisperModalOpen: whisperSTT.isModalOpen,
      whisperStatus: whisperSTT.status,
      whisperProgress: whisperSTT.progress,
      whisperCurrentFile: whisperSTT.currentFile,
      whisperError: whisperSTT.errorMessage,
    },
    actions: {
      toggleMute,
      finalizeUserSpeech,
      requestMicPermission,
      toggleAiMute,
      toggleDocs,
      toggleTranscript,
      toggleHelp,
      clearTranscripts,
      sendUserMessage,
      addDocument,
      removeDocument,
      endSession,
      viewSessionReport,
      handleExitTokenLimit,
      interruptAi,
      setAiState,
      resumeSession,
      onStayActive,
      startWhisperDownload: whisperSTT.startDownload,
      openWhisperModal: whisperSTT.openModal,
      closeWhisperModal: whisperSTT.closeModal,
    }
  };
};
