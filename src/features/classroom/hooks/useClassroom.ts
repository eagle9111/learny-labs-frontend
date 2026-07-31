import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { AIState, ConnectionStatus, TranscriptMessage } from '../interfaces/classroom.interface';
import { classroomService } from '../services/classroom.service';
import { audioRecorderService } from '../services/audio_recorder.service';
import { audioPlayerService } from '../services/audio_player.service';
import { useClassroomTimer } from './useClassroomTimer';
import { useClassroomTranscripts } from './useClassroomTranscripts';
import { useBoardGrid } from './useBoardGrid';
import { classroomApiService } from '../services/classroom_api.service';
import { ClassroomTranscriptProcessorService } from '../services/classroom_transcript_processor.service';

export const useClassroom = (sessionId: string) => {
  const router = useRouter();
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
  const [status, setStatus] = useState<ConnectionStatus>('connecting');
  const [pingMs, setPingMs] = useState<number>(0);
  const isPaused = false; // Disable auto-pause/disconnect system

  const sendUserMessageRef = useRef<any>(null);

  const { gridItems, addBoardItem, removeBoardItem, clearBoard } = useBoardGrid();

  const {
    transcripts,
    setTranscripts,
    activeExplanation,
    setActiveExplanation,
    isAiTurnActiveRef,
    parseBoardAndCleanText
  } = useClassroomTranscripts();



  const handleTimeLimitReached = useCallback(() => {
    audioRecorderService.stop();
    audioPlayerService.cleanup();
    classroomService.cleanup();
    setStatus('completed');
  }, []);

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
    fetchDocuments,
    addDocument,
    removeDocument
  } = useClassroomTimer({
    sessionId,
    aiState,
    status,
    onMaxTimeReached: handleTimeLimitReached
  });

  const endSession = useCallback(() => {
    audioRecorderService.stop();
    audioPlayerService.cleanup();
    classroomService.cleanup();
    if (projectId) {
      router.push(`/sessions/${projectId}/options`);
    } else {
      router.push('/');
    }
  }, [projectId, router]);

  // Load past transcripts and board notes from DB on mount
  useEffect(() => {
    classroomApiService.fetchSessionTranscripts(sessionId)
      .then((data) => {
        const grouped = ClassroomTranscriptProcessorService.groupSessionTranscripts(data);
        if (grouped.length > 0) {
          setTranscripts(grouped);
        }
      })
      .catch((err) => {
        console.error('Failed to load past session transcripts:', err);
      });

    classroomApiService.fetchSessionBoardNotes(sessionId)
      .then((notes) => {
        if (Array.isArray(notes) && notes.length > 0) {
          const latestNote = notes[notes.length - 1];
          setActiveExplanation({
            text: latestNote.content,
            timestamp: new Date(latestNote.created_at).toISOString(),
            type: 'explanation'
          });
        }
      })
      .catch((err) => {
        console.error('Failed to load past board notes:', err);
      });
  }, [sessionId, setTranscripts, setActiveExplanation]);

  useEffect(() => {
    if (!isLoaded) return;

    if (isCompleted) {
      audioRecorderService.stop();
      audioPlayerService.cleanup();
      classroomService.cleanup();
      setStatus('completed');
      return;
    }

    // Initialize WebSocket connection to backend only if session is not completed
    classroomService.initializeLiveSession(sessionId);

    // Subscribe to backend connection status and real ping latency
    const unsubscribeStatus = classroomService.subscribeStatus((newStatus, newPingMs) => {
      setStatus(newStatus);
      setPingMs(newPingMs);

      if (newStatus === 'connected') {
        setAiState((prev) => (prev === AIState.SETUP ? AIState.LISTENING : prev));
        
        // Begin microphone capturing loop
        audioRecorderService.stop();
        audioRecorderService.clearRecordedAudio();
        
        audioRecorderService.start(
          () => {}, // raw PCM data callback unused as chunks are accumulated locally
          (interimText) => {
            const text = interimText.trim();
            if (!text) return;
            if (aiStateRef.current !== AIState.LISTENING && aiStateRef.current !== AIState.SETUP) return;
            setTranscripts((prev) => {
              const index = prev.findIndex((msg) => msg.id === 'user-interim');
              const userMsg: TranscriptMessage = {
                id: 'user-interim',
                sender: 'user',
                text: text,
                timestamp: 'Live...',
                messageType: 'conversation',
                isInterim: true
              };

              if (index !== -1) {
                const updated = [...prev];
                updated[index] = userMsg;
                return updated;
              } else {
                return [...prev, userMsg];
              }
            });
          },
          (finalSpeechText) => {
            // Silence detected: complete speaking turn, send recognized text directly to backend
            audioRecorderService.clearRecordedAudio();
            const textToSend = finalSpeechText ? finalSpeechText.trim() : '';
            if (textToSend) {
              if (sendUserMessageRef.current) {
                sendUserMessageRef.current(textToSend);
              }
            } else {
              setAiState(AIState.LISTENING);
            }
          },
          sessionLanguageCode || 'en-US'
        ).catch((recorderErr) => {
          console.warn('[Classroom] Failed to start recorder:', recorderErr);
        });
      }
    });

    let isCurrentlyPlaying = false;
    let pendingAiState: AIState | null = null;

    // Subscribe to playing state to sync animation with audio
    const unsubscribePlaying = audioPlayerService.subscribePlaying((isPlaying) => {
      isCurrentlyPlaying = isPlaying;
      if (isPlaying) {
        setAiState(AIState.SPEAKING);
      } else {
        if (pendingAiState !== null) {
          setAiState(pendingAiState);
          pendingAiState = null;
        }

        // When audio finishes playing, flush transcript to target text instantly
        setTranscripts((prev) => {
          if (prev.length === 0) return prev;
          const last = prev[prev.length - 1];
          if (last.sender === 'ai' && last.targetText && last.text !== last.targetText) {
            const updated = [...prev];
            updated[updated.length - 1] = {
              ...last,
              text: last.targetText
            };
            return updated;
          }
          return prev;
        });
      }
    });

    // Subscribe to backend AI state updates
    const unsubscribeState = classroomService.subscribeState((newAiState) => {
      if (newAiState === AIState.LISTENING) {
        isAiTurnActiveRef.current = false;
      }
      if (newAiState === AIState.LISTENING || newAiState === AIState.THINKING) {
        if (isCurrentlyPlaying) {
          pendingAiState = newAiState;
        } else {
          setAiState(newAiState);
        }
      } else {
        setAiState(newAiState);
      }
    });

    // Subscribe to live transcript messages (user + AI)
    const unsubscribeTranscript = classroomService.subscribeTranscript((msg) => {
      setTranscripts((prev) => {
        const last = prev[prev.length - 1];

        if (msg.sender === 'user') {
          isAiTurnActiveRef.current = false;
          msg.messageType = 'conversation';

          if (last && last.sender === 'user') {
            const updated = [...prev];
            if (msg.isInterim) {
              updated[updated.length - 1] = {
                ...last,
                text: msg.text,
                isInterim: true
              };
            } else {
              const prevText = last.isInterim ? '' : last.text;
              const needsSpace = prevText && !prevText.endsWith(' ') && !msg.text.startsWith(' ');
              const mergedText = prevText ? `${prevText}${needsSpace ? ' ' : ''}${msg.text.trim()}` : msg.text.trim();
              updated[updated.length - 1] = {
                ...msg,
                text: mergedText,
                isInterim: false
              };
            }
            return updated;
          }
          return [...prev, msg];
        }

        if (msg.sender === 'ai') {
          if (last && last.sender === 'ai') {
            const updated = [...prev];
            const prevRaw = last.rawText || last.text;
            const needsSpace = !prevRaw.endsWith(' ') && !msg.text.startsWith(' ');
            const rawText = `${prevRaw}${needsSpace ? ' ' : ''}${msg.text}`;
            const { cleanText, boardText } = parseBoardAndCleanText(rawText);
            const targetText = cleanText || boardText || '';

            if (boardText) {
              setActiveExplanation({
                text: boardText,
                timestamp: last.timestamp,
                type: 'explanation'
              });
            }

            updated[updated.length - 1] = {
              ...last,
              rawText,
              targetText,
              text: targetText,
              explanation: boardText || undefined,
              messageType: boardText ? (cleanText ? 'combined' : 'explanation') : 'conversation'
            };
            return updated;
          } else {
            isAiTurnActiveRef.current = true;
            const rawText = msg.text;
            const { cleanText, boardText } = parseBoardAndCleanText(rawText);
            const targetText = cleanText || boardText || '';

            if (boardText) {
              setActiveExplanation({
                text: boardText,
                timestamp: msg.timestamp,
                type: 'explanation'
              });
            }

            const newMsg: TranscriptMessage = {
              ...msg,
              rawText,
              targetText,
              text: targetText,
              explanation: boardText || undefined,
              messageType: boardText ? (cleanText ? 'combined' : 'explanation') : 'conversation'
            };
            return [...prev, newMsg];
          }
        }

        return [...prev, msg];
      });
    });

    const unsubscribeBoardGrid = classroomService.subscribeBoardGrid((data) => {
      if (data.action === 'clear') {
        clearBoard();
      } else if (data.action === 'remove' && data.id) {
        removeBoardItem(data.id);
      } else if (data.content) {
        addBoardItem(data.content, data.content_type, data.priority, data.title, data.description);
      }
    });

    return () => {
      audioRecorderService.stop();
      audioPlayerService.cleanup();
      unsubscribeStatus();
      unsubscribeState();
      unsubscribePlaying();
      unsubscribeTranscript();
      unsubscribeBoardGrid();
      classroomService.cleanup();
    };
  }, [sessionId, isLoaded, isCompleted, addBoardItem]);

  const resumeSession = () => {
    classroomService.initializeLiveSession(sessionId);
  };

  const toggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      audioRecorderService.setMuted(next);
      return next;
    });
  };

  const toggleAiMute = () => {
    setIsAiMuted((prev) => {
      const next = !prev;
      audioPlayerService.setMuted(next);
      return next;
    });
  };

  const toggleDocs = async () => {
    if (!isDocsOpen) {
      const success = await fetchDocuments();
      if (!success) return; // Block opening the drawer if rate limited or failed
    }
    setIsDocsOpen((prev) => !prev);
  };
  const toggleTranscript = () => setIsTranscriptOpen((prev) => !prev);

  const sendUserMessage = (text: string) => {
    if (!text.trim()) return;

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
  sendUserMessageRef.current = sendUserMessage;

  const clearTranscripts = useCallback(() => {
    setTranscripts([]);
  }, [setTranscripts]);

  return {
    state: {
      aiState,
      isMuted,
      isAiMuted,
      documents,
      isDocsOpen,
      isTranscriptOpen,
      transcripts,
      gridItems,
      status,
      pingMs,
      isPaused,
      isCompleted,
      sessionName,
      projectId,
      gradeLevel,
      maxTimeMinutes,
      timeConsumedSeconds,
      activeExplanation,
      isSpeechSupported: audioRecorderService.isSpeechSupported()
    },
    actions: {
      toggleMute,
      toggleAiMute,
      toggleDocs,
      toggleTranscript,
      clearTranscripts,
      sendUserMessage,
      addDocument,
      removeDocument,
      endSession,
      setAiState,
      resumeSession
    }
  };
};
