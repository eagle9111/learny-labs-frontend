import { useEffect, useRef, useState } from 'react';
import { AIState, ConnectionStatus, TranscriptMessage } from '../interfaces/classroom.interface';
import { classroomService } from '../services/classroom.service';
import { audioRecorderService } from '../services/audio_recorder.service';
import { audioPlayerService } from '../services/audio_player.service';
import { TextFormattingService } from '@/core/services/text_formatting.service';

interface UseClassroomLiveSessionProps {
  sessionId: string;
  isLoaded: boolean;
  isCompleted: boolean;
  isPaused: boolean;
  sessionLanguageCode?: string;
  aiStateRef: React.MutableRefObject<AIState>;
  setAiState: (state: AIState | ((prev: AIState) => AIState)) => void;
  setTranscripts: React.Dispatch<React.SetStateAction<TranscriptMessage[]>>;
  isAiTurnActiveRef: React.MutableRefObject<boolean>;
  parseBoardAndCleanText: (text: string) => { cleanText: string; boardText: string | null };
  clearBoard: () => void;
  removeBoardItem: (id: string) => void;
  addBoardItem: (content: string, contentType?: any, priority?: any, title?: string, description?: string, width?: string, height?: string, id?: string) => void;
  onFinalSpeechText: (text: string) => void;
  setStatus: React.Dispatch<React.SetStateAction<ConnectionStatus>>;
  vadInterruptionEnabled?: boolean;
}

export const useClassroomLiveSession = ({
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
  onFinalSpeechText,
  setStatus,
  vadInterruptionEnabled = true
}: UseClassroomLiveSessionProps) => {
  const [pingMs, setPingMs] = useState<number>(0);
  
  const onFinalSpeechTextRef = useRef(onFinalSpeechText);
  onFinalSpeechTextRef.current = onFinalSpeechText;

  useEffect(() => {
    audioRecorderService.setVadInterruption(vadInterruptionEnabled, () => {
      console.log('[ClassroomLiveSession] Voice interruption triggered by VAD');
      audioPlayerService.stopAndClear();
      classroomService.interruptCurrentResponse();
      aiStateRef.current = AIState.LISTENING;
      setAiState(AIState.LISTENING);
    });
  }, [vadInterruptionEnabled, setAiState, aiStateRef]);

  useEffect(() => {
    if (!isLoaded) return;

    if (isCompleted || isPaused) {
      audioRecorderService.stop();
      audioPlayerService.stopAndClear();
      classroomService.cleanup();
      setStatus(isCompleted ? 'completed' : 'disconnected');
      return;
    }

    classroomService.initializeLiveSession(sessionId);

    const unsubscribeStatus = classroomService.subscribeStatus((newStatus, newPingMs) => {
      setStatus(newStatus);
      setPingMs(newPingMs);

      if (newStatus === 'connected') {
        // If past transcripts exist on an existing session, transition out of SETUP state immediately
        if (aiStateRef.current === AIState.SETUP) {
          setAiState(AIState.LISTENING);
        }

        // Only start recording if not already active to avoid killing in-progress speech turns on pings
        if (!audioRecorderService.getIsRecording()) {
          audioRecorderService.clearRecordedAudio();
          
          audioRecorderService.start(
            () => {},
            (interimText) => {
              const text = interimText.trim();
              if (!text || isCurrentlyPlaying || aiStateRef.current === AIState.SPEAKING) {
                setTranscripts((prev) => prev.filter((msg) => msg.id !== 'user-interim'));
                return;
              }
              setTranscripts((prev) => {
                const index = prev.findIndex((msg) => msg.id === 'user-interim');
                const userMsg: TranscriptMessage = {
                  id: 'user-interim',
                  sender: 'user',
                  text: text,
                  timestamp: '',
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
              audioRecorderService.clearRecordedAudio();
              const textToSend = finalSpeechText ? finalSpeechText.trim() : '';
              if (textToSend) {
                if (aiStateRef.current === AIState.SPEAKING || audioPlayerService.getIsPlaying()) {
                  audioPlayerService.stopAndClear();
                  classroomService.interruptCurrentResponse();
                }
                setTranscripts((prev) => prev.filter((msg) => msg.id !== 'user-interim'));
                onFinalSpeechTextRef.current(textToSend);
              } else {
                setTranscripts((prev) => prev.filter((msg) => msg.id !== 'user-interim'));
                setAiState(AIState.LISTENING);
              }
            },
            sessionLanguageCode || 'en-US'
          ).catch((recorderErr) => {
            console.warn('[Classroom] Failed to start recorder:', recorderErr);
          });
        }
      } else if (newStatus === 'disconnected') {
        audioRecorderService.stop();
      }
    });

    let isCurrentlyPlaying = false;
    let pendingAiState: AIState | null = null;

    const unsubscribePlaying = audioPlayerService.subscribePlaying((isPlaying) => {
      isCurrentlyPlaying = isPlaying;
      audioRecorderService.setAiSpeaking(isPlaying);
      if (isPlaying) {
        setAiState(AIState.SPEAKING);
        setTranscripts((prev) => prev.filter((msg) => msg.id !== 'user-interim'));
      } else {
        if (pendingAiState !== null) {
          setAiState(pendingAiState);
          pendingAiState = null;
        } else {
          setAiState(AIState.LISTENING);
        }
        isAiTurnActiveRef.current = false;

        setTranscripts((prev) => {
          if (prev.length === 0) return prev;
          const last = prev[prev.length - 1];
          if (last.sender === 'ai' && last.targetText && last.text !== last.targetText) {
            const updated = [...prev];
            updated[updated.length - 1] = {
              ...last,
              displayedLength: last.targetText.length,
              text: last.targetText
            };
            return updated;
          }
          return prev;
        });
      }
    });

    const unsubscribeAudioFallback = classroomService.subscribeAudioFallback((text) => {
      const cleanSpeech = TextFormattingService.cleanForSpeech(text);
      if (!cleanSpeech) return;
      audioRecorderService.recordAiSpokenText(cleanSpeech);
      
      console.log(`[TTS] Using Web Speech API (Local Fallback) for: "${cleanSpeech.substring(0, 30)}..."`);
      const utterance = new SpeechSynthesisUtterance(cleanSpeech);
      if (sessionLanguageCode) {
        utterance.lang = sessionLanguageCode;
      }
      
      utterance.onstart = () => {
        setAiState(AIState.SPEAKING);
        audioRecorderService.setAiSpeaking(true);
        setTranscripts((prev) => prev.filter((msg) => msg.id !== 'user-interim'));
      };
      
      utterance.onend = () => {
        audioRecorderService.setAiSpeaking(false);
        isAiTurnActiveRef.current = false;
        setAiState(AIState.LISTENING);
      };
      
      window.speechSynthesis.speak(utterance);
    });

    const unsubscribeState = classroomService.subscribeState((newAiState) => {
      if (newAiState === AIState.LISTENING) {
        isAiTurnActiveRef.current = false;
        setTranscripts((prev) => {
          if (prev.length === 0) return prev;
          const last = prev[prev.length - 1];
          if (last.sender === 'ai' && last.targetText && last.text !== last.targetText) {
            const updated = [...prev];
            updated[updated.length - 1] = {
              ...last,
              displayedLength: last.targetText.length,
              text: last.targetText
            };
            return updated;
          }
          return prev;
        });
      }

      if (newAiState === AIState.LISTENING || newAiState === AIState.THINKING) {
        isAiTurnActiveRef.current = false;
        if (isCurrentlyPlaying) {
          pendingAiState = newAiState;
        } else {
          setAiState(newAiState);
        }
      } else {
        setAiState(newAiState);
      }
    });

    const unsubscribeTranscript = classroomService.subscribeTranscript((msg) => {
      if (msg.sender === 'ai') {
        if (aiStateRef.current === AIState.SETUP) {
          setAiState(AIState.SPEAKING);
        }
        if (msg.text) {
          audioRecorderService.recordAiSpokenText(msg.text);
        }
      }
      setTranscripts((prev) => {
        const last = prev[prev.length - 1];

        if (msg.sender === 'user') {
          if (msg.text && (msg.text.includes('[SYSTEM EVENT') || msg.text.startsWith('[SESSION_') || msg.text.startsWith('[QUIZ RESPONSE'))) {
            return prev;
          }
          isAiTurnActiveRef.current = false;
          msg.messageType = 'conversation';

          // Only update in-place if it's the live interim bubble for the active user turn
          if (last && last.sender === 'user' && (last.isInterim || last.id === 'user-interim')) {
            const updated = [...prev];
            updated[updated.length - 1] = {
              ...last,
              id: msg.isInterim ? 'user-interim' : (msg.id || `user-${Date.now()}`),
              text: msg.text.trim(),
              isInterim: !!msg.isInterim
            };
            return updated;
          }
          return [...prev, msg];
        }

        if (msg.sender === 'ai') {
          const normalizeAiText = (str: string): string => {
            return (str || '')
              .replace(/([a-zA-Z0-9])\s+(['’](?:[a-zA-Z]+|\b))/g, '$1$2')
              .replace(/\bLear\s+ny\b/gi, 'Learny')
              .replace(/\s+([.,!?:;])/g, '$1');
          };

          // Only append to the same bubble if this is a streaming chunk of the exact same active AI turn
          const isSameAiTurn = Boolean(
            last &&
            last.sender === 'ai' &&
            (
              (msg.turnId && last.turnId && msg.turnId === last.turnId) ||
              (!msg.turnId && isAiTurnActiveRef.current)
            )
          );

          if (isSameAiTurn && last) {
            isAiTurnActiveRef.current = true;
            const updated = [...prev];
            const prevRaw = last.rawText || last.text;
            const rawText = normalizeAiText(`${prevRaw}${msg.text}`);
            const { cleanText, boardText } = parseBoardAndCleanText(rawText);
            const targetText = TextFormattingService.stripDuplicateTurnGreetings(cleanText || boardText || '');

            updated[updated.length - 1] = {
              ...last,
              rawText,
              targetText,
              text: targetText,
              turnId: msg.turnId || last.turnId,
              explanation: boardText || undefined,
              messageType: boardText ? (cleanText ? 'combined' : 'explanation') : 'conversation'
            };
            return updated;
          } else {
            // Start of a brand new AI turn: create a separate message bubble
            isAiTurnActiveRef.current = true;
            const rawText = normalizeAiText(msg.text);
            const { cleanText, boardText } = parseBoardAndCleanText(rawText);
            const targetText = TextFormattingService.stripDuplicateTurnGreetings(cleanText || boardText || '');

            const newMsg: TranscriptMessage = {
              ...msg,
              id: msg.turnId || msg.id || `ai-${Date.now()}-${Math.random()}`,
              rawText,
              targetText,
              text: targetText,
              turnId: msg.turnId,
              explanation: boardText || undefined,
              messageType: boardText ? (cleanText ? 'combined' : 'explanation') : 'conversation'
            };
            return [...prev, newMsg];
          }
        }

        return [...prev, msg];
      });
    });

    const unsubscribePipelineLog = classroomService.subscribePipelineLog((log) => {
      if (log.step === 'pipeline_end') {
        isAiTurnActiveRef.current = false;
      }
    });

    const unsubscribeBoardGrid = classroomService.subscribeBoardGrid((data) => {
      if (data.action === 'clear') {
        clearBoard();
      } else if (data.action === 'remove') {
        if (data.id) {
          removeBoardItem(data.id);
        } else {
          clearBoard();
        }
      } else if (data.content) {
        addBoardItem(data.content, data.content_type, data.priority, data.title, data.description, data.width, data.height, data.id);
      }
    });

    // Safety fallback: Dismiss setup loader after 8s if AI response takes long
    const setupSafetyTimer = setTimeout(() => {
      setAiState((prev) => (prev === AIState.SETUP ? AIState.LISTENING : prev));
    }, 8000);

    // Add beforeunload listener to guarantee cleanup if user closes tab
    const handleBeforeUnload = () => {
      classroomService.cleanup();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      clearTimeout(setupSafetyTimer);
      audioRecorderService.stop();
      audioPlayerService.destroy();
      unsubscribeStatus();
      unsubscribeState();
      unsubscribePlaying();
      unsubscribeTranscript();
      unsubscribePipelineLog();
      unsubscribeBoardGrid();
      unsubscribeAudioFallback();
      classroomService.cleanup();
    };
  }, [sessionId, isLoaded, isCompleted, isPaused, addBoardItem, clearBoard, removeBoardItem, sessionLanguageCode]);

  return { pingMs };
};
