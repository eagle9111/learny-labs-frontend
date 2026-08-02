import { useEffect, useRef, useState } from 'react';
import { AIState, ConnectionStatus, TranscriptMessage } from '../interfaces/classroom.interface';
import { classroomService } from '../services/classroom.service';
import { audioRecorderService } from '../services/audio_recorder.service';
import { audioPlayerService } from '../services/audio_player.service';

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
  setStatus
}: UseClassroomLiveSessionProps) => {
  const [pingMs, setPingMs] = useState<number>(0);
  
  const onFinalSpeechTextRef = useRef(onFinalSpeechText);
  onFinalSpeechTextRef.current = onFinalSpeechText;

  useEffect(() => {
    if (!isLoaded) return;

    if (isCompleted || isPaused) {
      audioRecorderService.stop();
      audioPlayerService.stopAndClear();
      audioPlayerService.cleanup();
      classroomService.cleanup();
      setStatus(isCompleted ? 'completed' : 'disconnected');
      return;
    }

    classroomService.initializeLiveSession(sessionId);

    const unsubscribeStatus = classroomService.subscribeStatus((newStatus, newPingMs) => {
      setStatus(newStatus);
      setPingMs(newPingMs);

      if (newStatus === 'connected') {
        setAiState((prev) => (prev === AIState.SETUP ? AIState.LISTENING : prev));
        
        audioRecorderService.stop();
        audioRecorderService.clearRecordedAudio();
        
        audioRecorderService.start(
          () => {},
          (interimText) => {
            const text = interimText.trim();
            if (!text) return;
            if (aiStateRef.current === AIState.SPEAKING || audioPlayerService.getIsPlaying()) {
              audioPlayerService.stopAndClear();
              classroomService.interruptCurrentResponse();
              setAiState(AIState.LISTENING);
            }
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
            audioRecorderService.clearRecordedAudio();
            const textToSend = finalSpeechText ? finalSpeechText.trim() : '';
            if (textToSend) {
              if (aiStateRef.current === AIState.SPEAKING || audioPlayerService.getIsPlaying()) {
                audioPlayerService.stopAndClear();
                classroomService.interruptCurrentResponse();
              }
              onFinalSpeechTextRef.current(textToSend);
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

    const unsubscribePlaying = audioPlayerService.subscribePlaying((isPlaying) => {
      isCurrentlyPlaying = isPlaying;
      if (isPlaying) {
        setAiState(AIState.SPEAKING);
      } else {
        if (pendingAiState !== null) {
          setAiState(pendingAiState);
          pendingAiState = null;
        } else if (!isAiTurnActiveRef.current) {
          setAiState(AIState.LISTENING);
        }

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

    const unsubscribeTranscript = classroomService.subscribeTranscript((msg) => {
      setTranscripts((prev) => {
        const last = prev[prev.length - 1];

        if (msg.sender === 'user') {
          if (msg.text && msg.text.includes('[SYSTEM EVENT')) {
            return prev;
          }
          isAiTurnActiveRef.current = false;
          msg.messageType = 'conversation';

          if (last && last.sender === 'user') {
            const updated = [...prev];
            if (msg.isInterim) {
              updated[updated.length - 1] = { ...last, text: msg.text, isInterim: true };
            } else {
              const prevText = last.isInterim ? '' : last.text;
              const needsSpace = prevText && !prevText.endsWith(' ') && !msg.text.startsWith(' ');
              const mergedText = prevText ? `${prevText}${needsSpace ? ' ' : ''}${msg.text.trim()}` : msg.text.trim();
              updated[updated.length - 1] = { ...msg, text: mergedText, isInterim: false };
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
            const currentDispLen = last.displayedLength ?? 0;

            updated[updated.length - 1] = {
              ...last,
              rawText,
              targetText,
              displayedLength: currentDispLen,
              text: targetText.slice(0, currentDispLen),
              explanation: boardText || undefined,
              messageType: boardText ? (cleanText ? 'combined' : 'explanation') : 'conversation'
            };
            return updated;
          } else {
            isAiTurnActiveRef.current = true;
            const rawText = msg.text;
            const { cleanText, boardText } = parseBoardAndCleanText(rawText);
            const targetText = cleanText || boardText || '';

            const newMsg: TranscriptMessage = {
              ...msg,
              rawText,
              targetText,
              displayedLength: 0, // ALWAYS 0 when AI turn starts! Text will reveal with audio.
              text: '',
              explanation: boardText || undefined,
              messageType: boardText ? (cleanText ? 'combined' : 'explanation') : 'conversation'
            };
            return [...prev, newMsg];
          }
        }

        return [...prev, msg];
      });
    });

    // Smooth audio-synchronized text typewriter animation
    const animInterval = setInterval(() => {
      setTranscripts((prev) => {
        if (prev.length === 0) return prev;
        const last = prev[prev.length - 1];
        if (last.sender !== 'ai') return prev;

        const target = last.targetText || '';
        if (!target) return prev;

        const currentLen = last.displayedLength ?? 0;
        if (currentLen >= target.length) return prev;

        const isPlaying = audioPlayerService.getIsPlaying();
        
        // Pacing strategy:
        // If audio is currently playing, reveal characters matching natural speech rate (~18-25 chars/sec)
        // If remaining backlog is large, adaptively step faster to avoid falling behind audio.
        let step = 0;
        if (isPlaying) {
          const diff = target.length - currentLen;
          step = diff > 80 ? 3 : diff > 30 ? 2 : 1;
        } else if (!isAiTurnActiveRef.current) {
          // AI turn finished generating and audio ended: catch up smoothly
          step = Math.max(1, Math.ceil((target.length - currentLen) / 5));
        }

        if (step <= 0) return prev;

        const nextLen = Math.min(target.length, currentLen + step);
        if (nextLen === currentLen) return prev;

        const updated = [...prev];
        updated[updated.length - 1] = {
          ...last,
          displayedLength: nextLen,
          text: target.slice(0, nextLen)
        };
        return updated;
      });
    }, 35);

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

    return () => {
      audioRecorderService.stop();
      audioPlayerService.cleanup();
      clearInterval(animInterval);
      unsubscribeStatus();
      unsubscribeState();
      unsubscribePlaying();
      unsubscribeTranscript();
      unsubscribeBoardGrid();
      classroomService.cleanup();
    };
  }, [sessionId, isLoaded, isCompleted, isPaused, addBoardItem, clearBoard, removeBoardItem, sessionLanguageCode]);

  return { pingMs };
};
