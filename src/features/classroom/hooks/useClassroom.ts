import { useAgentWorking } from './useAgentWorking';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { AIState, ConnectionStatus, TranscriptMessage } from '../interfaces/classroom.interface';
import { classroomService } from '../services/classroom.service';
import { audioRecorderService } from '../services/audio_recorder.service';
import { audioPlayerService } from '../services/audio_player.service';
import { useClassroomSetup } from './useClassroomSetup';
import { useClassroomTimer } from './useClassroomTimer';
import { useClassroomTranscripts } from './useClassroomTranscripts';
import { useBoardGrid } from './useBoardGrid';
import { useAutoPause } from './useAutoPause';
import { useClassroomLiveSession } from './useClassroomLiveSession';
import { useDeepgramSTT } from './useDeepgramSTT';
import { deepgramSTTService } from '../services/stt/deepgram_stt.service';
import { SpeechLanguage } from '../interfaces/stt.interface';
import { classroomApiService } from '../services/classroom_api.service';
import { ClassroomTranscriptProcessorService } from '../services/classroom_transcript_processor.service';
import { micMuteToolService } from '../services/tools/mic_mute_tool.service';
import { aiVoiceMuteToolService } from '../services/tools/ai_voice_mute_tool.service';
import { sessionEndToolService } from '../services/tools/session_end_tool.service';
import { aiCutoffToolService } from '../services/tools/ai_cutoff_tool.service';
import { useTokenBudget } from '@/core/hooks/useTokenBudget';
import { useActiveQuestion } from './useActiveQuestion';
import { BoardContentType, BoardPriority } from '../interfaces/board-grid.interface';
import { showAlert } from '@/core/shared/alert';
import { useAuthStore } from '@/core/store/authStore';
import { getSessionStartPrompt, getSessionResumePrompt } from '../services/classroom_dialogue.helper';

export const useClassroom = (sessionId: string) => {
  const router = useRouter();
  const agentWorking = useAgentWorking();
  const { isSettingUpEnvironment, runInitialTurn } = useClassroomSetup(sessionId);
  const user = useAuthStore((state) => state.user);
  const [aiState, setAiStateState] = useState<AIState>(AIState.SETUP);
  const aiStateRef = useRef<AIState>(AIState.SETUP);
  const setAiState = useCallback((state: AIState | ((prev: AIState) => AIState)) => {
    setAiStateState((prev) => {
      const next = typeof state === 'function' ? state(prev) : state;
      aiStateRef.current = next;
      return next;
    });
  }, []);
  const [isAiMuted, setIsAiMuted] = useState(() => audioPlayerService.getIsMuted());
  const [isDocsOpen, setIsDocsOpen] = useState(false);
  const [isTranscriptOpen, setIsTranscriptOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [status, setStatus] = useState<ConnectionStatus>('disconnected');

  // Anti-spam & Safety Timeout: Lock inputs when AI is loading or session completed
  const [isThinkingTimedOut, setIsThinkingTimedOut] = useState<boolean>(false);
  const isThinkingTimedOutRef = useRef<boolean>(false);
  const thinkingTimeoutTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Arm 25s safety timeout whenever AI enters THINKING state to prevent permanent freeze
  useEffect(() => {
    if (aiState === AIState.THINKING) {
      setIsThinkingTimedOut(false);
      isThinkingTimedOutRef.current = false;
      if (thinkingTimeoutTimerRef.current) {
        clearTimeout(thinkingTimeoutTimerRef.current);
      }
      thinkingTimeoutTimerRef.current = setTimeout(() => {
        if (classroomService.isAgentWorking()) {
          return;
        }
        console.warn('[useClassroom] AI thinking safety timeout (90s) reached — releasing input locks');
        setIsThinkingTimedOut(true);
        isThinkingTimedOutRef.current = true;
      }, 90000);
    } else {
      setPipelineStepLabel(null);
      if (thinkingTimeoutTimerRef.current) {
        clearTimeout(thinkingTimeoutTimerRef.current);
        thinkingTimeoutTimerRef.current = null;
      }
      setIsThinkingTimedOut(false);
      isThinkingTimedOutRef.current = false;
    }

    return () => {
      if (thinkingTimeoutTimerRef.current) {
        clearTimeout(thinkingTimeoutTimerRef.current);
      }
    };
  }, [aiState]);
  const [initialTranscriptCheckDone, setInitialTranscriptCheckDone] = useState(false);
  const [hasPastTranscripts, setHasPastTranscripts] = useState(false);
  const hasSentInitialGreeting = useRef(false);

  useEffect(() => {
    hasSentInitialGreeting.current = false;
  }, [sessionId]);

  const [isUserSpeaking, setIsUserSpeaking] = useState(false);
  const { isLocked, resetCountdownFormatted, refreshBudget } = useTokenBudget();
  const [isTokenLimitExceeded, setIsTokenLimitExceeded] = useState(false);

  useEffect(() => {
    refreshBudget();
  }, [refreshBudget]);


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

  const [isFairUsagePaused, setIsFairUsagePaused] = useState(false);
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = classroomService.subscribeFairUsage(() => {
      setIsFairUsagePaused(true);
      audioRecorderService.stop();
      audioPlayerService.stopAndClear();
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubscribe = audioPlayerService.subscribeMuted(setIsAiMuted);
    return unsubscribe;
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
        setIsThinkingTimedOut(false);
        isThinkingTimedOutRef.current = false;
      }
    });
    return () => unsubscribe();
  }, []);

  const { gridItems, addBoardItem, removeBoardItem, updateBoardItem, clearBoard } = useBoardGrid();
  const resetUserActivityRef = useRef<() => void>(() => { });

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
    projectName,
    gradeLevel,
    sessionLanguage,
    sessionLanguageCode,
    pingTimeoutSeconds,
    sessionTimeoutSeconds,
    vadInterruptionEnabled,
    isFlagged,
    fetchDocuments,
    addDocument,
    removeDocument,
    flushConsumedTimeToDb
  } = useClassroomTimer({
    sessionId,
    aiState,
    status,
    isPaused: sessionPaused,
    onMaxTimeReached: handleTimeLimitReached
  });

  useEffect(() => {
    if (isFlagged) {
      setIsFairUsagePaused(true);
      audioRecorderService.stop();
      audioPlayerService.stopAndClear();
    }
  }, [isFlagged]);

  const {
    isPaused,
    idleWarningTime,
    resumeSession,
    onStayActive,
    resetUserActivity
  } = useAutoPause({
    sessionId,
    aiState,
    isCompleted,
    transcripts,
    pingTimeoutSeconds,
    sessionTimeoutSeconds,
    onPauseChange: setSessionPaused,
  });

  resetUserActivityRef.current = resetUserActivity;

  const [isEndingSession, setIsEndingSession] = useState(false);
  const isEndingSessionRef = useRef(false);

  const endSession = useCallback(async () => {
    if (isEndingSessionRef.current) return;
    isEndingSessionRef.current = true;
    setIsEndingSession(true);
    try {
      if (flushConsumedTimeToDb) {
        await flushConsumedTimeToDb();
      }
      sessionEndToolService.execute(router, sessionId, projectId);
    } catch (e) {
      console.error('Failed to cleanly end session:', e);
      isEndingSessionRef.current = false;
      setIsEndingSession(false);
    }
  }, [flushConsumedTimeToDb, projectId, router, sessionId]);

  const flushConsumedTimeToDbRef = useRef(flushConsumedTimeToDb);
  useEffect(() => {
    flushConsumedTimeToDbRef.current = flushConsumedTimeToDb;
  }, [flushConsumedTimeToDb]);

  // Cleanly close connection & complete session when navigating back with device (hardware back / gesture / browser back)
  useEffect(() => {
    const handleDeviceBack = () => {
      try {
        if (typeof window !== 'undefined') {
          sessionStorage.setItem('learny_pending_session_review', sessionId);
        }
      } catch { }
      if (flushConsumedTimeToDbRef.current) {
        flushConsumedTimeToDbRef.current();
      }
      classroomApiService.completeSession(sessionId).catch(console.error);
      audioRecorderService.stop();
      audioPlayerService.cleanup();
      classroomService.cleanup();
    };

    window.addEventListener('popstate', handleDeviceBack);

    return () => {
      window.removeEventListener('popstate', handleDeviceBack);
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
            addBoardItem(
              item.content,
              (item.content_type as BoardContentType) || 'text',
              (item.priority as BoardPriority) || 'medium',
              item.title,
              item.description,
              undefined,
              undefined,
              item.id
            );
          });
        }
      })
      .catch((err) => {
        console.error('Failed to load active board items:', err);
      });
  }, [sessionId, setTranscripts, addBoardItem, clearBoard]);

  useEffect(() => {
    if (isLoaded && initialTranscriptCheckDone && status === 'connected' && !hasSentInitialGreeting.current && !isFairUsagePaused && !isFlagged) {
      hasSentInitialGreeting.current = true;
      if (hasPastTranscripts) {
        // Learny Labs Tutor proactively resumes and speaks its greeting turn!
        void runInitialTurn(() => classroomService.sendUserText(getSessionResumePrompt(sessionLanguage)));
      } else {
        // Brand new session: Learny Labs Tutor proactively initiates the greeting and lesson setup!
        void runInitialTurn(() => classroomService.sendUserText(getSessionStartPrompt(sessionLanguage)));
      }
    }
  }, [isLoaded, initialTranscriptCheckDone, status, hasPastTranscripts, sessionLanguage, isFairUsagePaused, isFlagged, runInitialTurn]);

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

  // Speech coalescing buffer to prevent fragmented speech prompts
  const speechBufferRef = useRef<string>('');
  const speechDebounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const flushSpeechBuffer = useCallback(() => {
    if (speechDebounceTimerRef.current) {
      clearTimeout(speechDebounceTimerRef.current);
      speechDebounceTimerRef.current = null;
    }
    const combined = speechBufferRef.current.trim();
    speechBufferRef.current = '';
    if (aiStateRef.current === AIState.THINKING || classroomService.isAgentWorking()) {
      console.warn('[Classroom] Discarding speech buffer flush while AI is thinking');
      setIsUserSpeaking(false);
      return;
    }
    if (combined && sendUserMessageRef.current) {
      sendUserMessageRef.current(combined);
    }
    setIsUserSpeaking(false);
  }, []);

  const handleSpeechFinal = useCallback((textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean) return;

    if (aiStateRef.current === AIState.THINKING || classroomService.isAgentWorking()) {
      console.warn('[Classroom] Discarding speech final while AI is thinking');
      return;
    }

    if (speechBufferRef.current) {
      speechBufferRef.current = `${speechBufferRef.current} ${clean}`;
    } else {
      speechBufferRef.current = clean;
    }

    setTranscripts((prev) => {
      const index = prev.findIndex((msg) => msg.id === 'user-interim');
      const userMsg: TranscriptMessage = {
        id: 'user-interim',
        sender: 'user',
        text: speechBufferRef.current,
        timestamp: '',
        messageType: 'conversation',
        isInterim: true,
      };
      if (index !== -1) {
        const updated = [...prev];
        updated[index] = userMsg;
        return updated;
      }
      return [...prev, userMsg];
    });

    if (speechDebounceTimerRef.current) {
      clearTimeout(speechDebounceTimerRef.current);
    }
    // Allow a natural pause for the user to continue speaking before finalizing the turn
    speechDebounceTimerRef.current = setTimeout(() => {
      flushSpeechBuffer();
    }, 1200);
  }, [flushSpeechBuffer, setTranscripts]);

  const isAiThinking = aiState === AIState.THINKING || agentWorking;

  const deepgramSTT = useDeepgramSTT({
    initialLanguage: sessionLanguageCode,
    isAiThinking,
    onFinalTranscript: handleSpeechFinal,
    onInterimTranscript: (interimText) => {
      const text = interimText.trim();
      const display = speechBufferRef.current
        ? (text ? `${speechBufferRef.current} ${text}` : speechBufferRef.current)
        : text;

      setTranscripts((prev) => {
        if (!display) return prev.filter((msg) => msg.id !== 'user-interim');
        const index = prev.findIndex((msg) => msg.id === 'user-interim');
        const userMsg: TranscriptMessage = {
          id: 'user-interim',
          sender: 'user',
          text: display,
          timestamp: '',
          messageType: 'conversation',
          isInterim: true,
        };
        if (index !== -1) {
          const updated = [...prev];
          updated[index] = userMsg;
          return updated;
        }
        return [...prev, userMsg];
      });
    },
    onSpeechActivity: (speaking) => {
      setIsUserSpeaking(speaking);
    },
    onError: () => {
      setIsUserSpeaking(false);
      setIsTranscriptOpen(true);
    },
  });

  // The mic is muted whenever an on-demand turn is neither recording nor connecting
  const isMuted = !deepgramSTT.isRecording && !deepgramSTT.isConnecting;

  const isAiLoading =
    agentWorking ||
    (aiState === AIState.THINKING && !isThinkingTimedOut) ||
    isSettingUpEnvironment ||
    status === 'connecting';

  const isInputLocked =
    Boolean(isCompleted) ||
    Boolean(isEndingSession) ||
    isAiLoading ||
    aiState === AIState.THINKING;

  const stopTurnRef = useRef(deepgramSTT.stopTurn);
  stopTurnRef.current = deepgramSTT.stopTurn;

  useEffect(() => {
    if (isCompleted || isPaused) {
      if (deepgramSTT.isRecording || deepgramSTT.isConnecting) {
        stopTurnRef.current(false);
      }
    }
  }, [isCompleted, isPaused, deepgramSTT.isRecording, deepgramSTT.isConnecting]);

  const isTogglingMicRef = useRef(false);
  const toggleMute = async () => {
    if (isTogglingMicRef.current) return;
    if (isCompleted || isEndingSession) {
      console.warn('[Classroom] Voice turn blocked: Session is completed or ending');
      return;
    }
    isTogglingMicRef.current = true;
    try {
      if (deepgramSTT.isRecording || deepgramSTT.isConnecting) {
        flushSpeechBuffer();
        await deepgramSTT.stopTurn(true);
        setIsUserSpeaking(false);
      } else {
        const started = await deepgramSTT.startTurn();
        if (!started) {
          setIsUserSpeaking(false);
          const isSecure = typeof window !== 'undefined' && window.isSecureContext;
          const origin = typeof window !== 'undefined' ? window.location.origin : '';
          if (!isSecure && !origin.includes('localhost') && !origin.includes('127.0.0.1')) {
            showAlert.warning(
              `Microphone Blocked: Insecure HTTP Context (${origin}). Mobile browsers strictly block microphone access on plain HTTP. Please test via localhost or HTTPS.`
            );
          }
        }
      }
    } finally {
      setTimeout(() => {
        isTogglingMicRef.current = false;
      }, 400);
    }
  };

  const finalizeUserSpeech = useCallback(() => {
    if (isCompleted || isEndingSession || isAiLoading || aiStateRef.current === AIState.THINKING || classroomService.isAgentWorking()) {
      return;
    }
    flushSpeechBuffer();
    deepgramSTT.commitTurn();
  }, [deepgramSTT, flushSpeechBuffer, isCompleted, isEndingSession, isAiLoading]);

  const requestMicPermission = async () => {
    // Prime the actual Deepgram VAD context before the legacy permission flow awaits.
    void deepgramSTTService.unlockAudioContext().catch(() => {});
    const granted = await audioRecorderService.requestPermissionAndStart();
    if (granted) {
      await deepgramSTT.startTurn();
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
    aiVoiceMuteToolService.execute(audioPlayerService.getIsMuted());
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
    setPipelineStepLabel(null);

    const isArabic = sessionLanguageCode?.toLowerCase().startsWith('ar');
    const noticeMsg: TranscriptMessage = {
      id: `ai-stop-${Date.now()}`,
      sender: 'ai',
      text: isArabic ? '⏹️ تم إيقاف التوليد. أنا أستمع إليك.' : '⏹️ Stopped response. I am listening.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isInterim: false,
    };
    setTranscripts((prev) => [...prev, noticeMsg]);
  }, [sessionLanguageCode, setAiState, setTranscripts]);

  const lastSentUserMessageRef = useRef<{ text: string; norm: string; time: number }>({ text: '', norm: '', time: 0 });

  const normalizeUserText = (str: string): string => {
    return str.toLowerCase().replace(/[^a-z0-9]/gi, '').trim();
  };

  const sendUserMessage = (text: string) => {
    if (speechDebounceTimerRef.current) {
      clearTimeout(speechDebounceTimerRef.current);
      speechDebounceTimerRef.current = null;
    }
    speechBufferRef.current = '';

    const cleanText = text.trim();
    if (!cleanText) return;

    // Strict Anti-Spam Guard: Reject submission when session is completed or AI is loading/thinking
    if (isCompleted || isEndingSession || aiStateRef.current === AIState.THINKING || classroomService.isAgentWorking()) {
      console.warn('[Classroom] Blocked duplicate/spam message submission: AI is loading or session completed');
      return;
    }

    const normText = normalizeUserText(cleanText);
    const now = Date.now();

    // Deduplication guard: block duplicate submission of identical normalized message within 6 seconds
    if (
      lastSentUserMessageRef.current.norm === normText &&
      now - lastSentUserMessageRef.current.time < 6000
    ) {
      console.warn('[Classroom] Blocked duplicate message submission:', cleanText);
      return;
    }
    lastSentUserMessageRef.current = { text: cleanText, norm: normText, time: now };

    // Cleanly interrupt previous stream (speaking, playing audio, or background generation)
    // so the new student inquiry takes immediate priority without lock collision
    const wasBackgroundBusy =
      aiStateRef.current === AIState.SPEAKING ||
      audioPlayerService.getIsPlaying();

    if (wasBackgroundBusy) {
      audioPlayerService.stopAndClear();
      classroomService.interruptCurrentResponse();
    }

    aiStateRef.current = AIState.THINKING;
    setAiState(AIState.THINKING);
    setPipelineStepLabel('Processing your message...');

    const userMsg: TranscriptMessage = {
      id: `user-${now}`,
      sender: 'user',
      text: cleanText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      messageType: 'conversation'
    };

    setTranscripts((prev) => {
      const filtered = prev.filter((msg) => msg.id !== 'user-interim');
      const lastMsg = filtered[filtered.length - 1];

      // If the preceding message is also a user utterance, check if it's identical or a refined version
      if (lastMsg && lastMsg.sender === 'user') {
        const lastNorm = normalizeUserText(lastMsg.text);
        if (
          lastNorm === normText ||
          (normText.length > 0 && lastNorm.startsWith(normText)) ||
          (lastNorm.length > 0 && normText.startsWith(lastNorm))
        ) {
          // Update the existing bubble in place rather than creating a duplicate!
          const updated = [...filtered];
          updated[updated.length - 1] = {
            ...lastMsg,
            text: cleanText.length >= lastMsg.text.length ? cleanText : lastMsg.text,
            timestamp: userMsg.timestamp || lastMsg.timestamp,
          };
          return updated;
        }
      }

      return [...filtered, userMsg];
    });
    classroomService.sendUserText(cleanText);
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

  const handleOpenUnfreezeSupport = useCallback(() => {
    setIsSupportModalOpen(true);
  }, []);

  const handleCloseSupportModal = useCallback(() => {
    setIsSupportModalOpen(false);
  }, []);

  const handleExitFairUsage = useCallback(() => {
    audioRecorderService.stop();
    audioPlayerService.destroy();
    classroomService.cleanup();
    if (projectId) {
      router.push(`/sessions/${projectId}`);
    } else {
      router.push('/');
    }
  }, [projectId, router]);

  const handleUnfreezeSuccess = useCallback(() => {
    setIsSupportModalOpen(false);
    showAlert.success('Your unfreeze request has been sent to our team. We will review it shortly.');
    handleExitFairUsage();
  }, [handleExitFairUsage]);

  const removeBoardItemHandler = useCallback((itemId: string) => {
    removeBoardItem(itemId);
    if (sessionId) {
      classroomApiService.deleteActiveBoardItem(sessionId, itemId).catch((err) => {
        console.warn('[Classroom] Failed to delete active board item on server:', err);
      });
    }
  }, [sessionId, removeBoardItem]);

  const updateBoardItemContentHandler = useCallback((itemId: string, newContent: string) => {
    updateBoardItem(itemId, newContent);
    if (sessionId) {
      classroomApiService.updateActiveBoardItem(sessionId, itemId, newContent).catch((err) => {
        console.warn('[Classroom] Failed to update active board item content on server:', err);
      });
    }
  }, [sessionId, updateBoardItem]);

  const interimMessage = transcripts.find((t) => t.id === 'user-interim' || t.isInterim);
  const interimTranscript = deepgramSTT.interimTranscript?.trim() || interimMessage?.text?.trim() || '';

  return {
    state: {
      aiState,
      isSettingUpEnvironment: (isSettingUpEnvironment || status === 'connecting' || aiState === AIState.SETUP)
        && !isCompleted && !isPaused && !isTokenLimitExceeded && !isFairUsagePaused && !isEndingSession,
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
      isAiLoading,
      isInputLocked,
      status,
      pingMs,
      isPaused,
      isCompleted,
      isEndingSession,
      isTokenLimitExceeded,
      resetCountdownFormatted,
      isFairUsagePaused,
      isSupportModalOpen,
      sessionName,
      projectId,
      projectName,
      userEmail: user?.email || '',
      gradeLevel,
      maxTimeMinutes,
      timeConsumedSeconds,
      idleWarningTime,
      isSpeechSupported: audioRecorderService.isSpeechSupported(),
      isUserSpeaking,
      micPermissionNeeded,
      sessionLanguage,
      sessionLanguageCode,
      speechLanguageShortLabel: deepgramSTT.selectedLanguageOption.shortLabel,
      speechLanguageCode: deepgramSTT.selectedLanguage,
      speechProgressPercent: deepgramSTT.progressPercent,
      showSpeechProgressRing: deepgramSTT.showProgressRing,
      speechTimeRemainingSeconds: deepgramSTT.timeRemainingSeconds,
      isLangMenuOpen: deepgramSTT.isLangMenuOpen,
      isSpeechConnecting: deepgramSTT.isConnecting,
      isSpeechStreaming: deepgramSTT.isStreaming,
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
      handleOpenUnfreezeSupport,
      handleCloseSupportModal,
      handleExitFairUsage,
      handleUnfreezeSuccess,
      interruptAi,
      setAiState,
      resumeSession,
      onStayActive,
      removeBoardItem: removeBoardItemHandler,
      updateBoardItemContent: updateBoardItemContentHandler,
      selectSpeechLanguage: deepgramSTT.selectLanguage,
      toggleLangMenu: deepgramSTT.toggleLangMenu,
      closeLangMenu: deepgramSTT.closeLangMenu,
    }
  };
};
