import { useState, useEffect, useCallback, useRef } from 'react';
import { AIState, TranscriptMessage } from '../interfaces/classroom.interface';
import { classroomService } from '../services/classroom.service';
import { audioRecorderService } from '../services/audio_recorder.service';
import { audioPlayerService } from '../services/audio_player.service';

interface UseAutoPauseProps {
  sessionId: string;
  aiState: AIState;
  isCompleted: boolean;
  transcripts: TranscriptMessage[];
  pingTimeoutSeconds?: number;
  sessionTimeoutSeconds?: number;
  onPauseChange?: (isPaused: boolean) => void;
}

export const useAutoPause = ({
  sessionId,
  aiState,
  isCompleted,
  transcripts,
  pingTimeoutSeconds = 20,
  sessionTimeoutSeconds = 100,
  onPauseChange,
}: UseAutoPauseProps) => {
  const [isPaused, setIsPaused] = useState(false);
  const [idleWarningTime, setIdleWarningTime] = useState<number | null>(null);

  // Synchronous state refs to prevent stale closure issues in event listeners & timer callbacks
  const isAudioPlayingRef = useRef<boolean>(false);
  const prevIsPlayingRef = useRef<boolean>(false);
  const aiStateRef = useRef<AIState>(aiState);
  const isPausedRef = useRef<boolean>(false);
  const isCompletedRef = useRef<boolean>(isCompleted);
  const pingTimeoutSecondsRef = useRef<number>(pingTimeoutSeconds);
  const sessionTimeoutSecondsRef = useRef<number>(sessionTimeoutSeconds);

  // Sync refs with current prop/state values
  useEffect(() => {
    aiStateRef.current = aiState;
  }, [aiState]);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    isCompletedRef.current = isCompleted;
  }, [isCompleted]);

  useEffect(() => {
    pingTimeoutSecondsRef.current = pingTimeoutSeconds;
    sessionTimeoutSecondsRef.current = sessionTimeoutSeconds;
  }, [pingTimeoutSeconds, sessionTimeoutSeconds]);


  // ---------- timer handles ----------
  const pingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const warningTimerRef = useRef<NodeJS.Timeout | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Tracks whether we have already sent the idle ping in this idle cycle
  const hasPingedRef = useRef(false);
  // Distinguishes an AI turn responding to an idle ping from a normal turn answering user questions
  const isIdlePingTurnRef = useRef(false);
  // Timestamp of the last genuine user interaction (speech, click, touch, key, message)
  const [initialIdleStart] = useState(() => Date.now());
  const idleStartRef = useRef<number>(initialIdleStart);

  // ---------- clear helpers ----------
  const clearPingTimer = useCallback(() => {
    if (pingTimerRef.current) {
      clearTimeout(pingTimerRef.current);
      pingTimerRef.current = null;
    }
  }, []);

  const clearWarningTimer = useCallback(() => {
    if (warningTimerRef.current) {
      clearTimeout(warningTimerRef.current);
      warningTimerRef.current = null;
    }
  }, []);

  const clearCountdownInterval = useCallback(() => {
    if (countdownIntervalRef.current) {
      clearTimeout(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
  }, []);

  // Clear idle timers whenever tutor enters a non-listening state or is working
  useEffect(() => {
    if (aiState !== AIState.LISTENING || classroomService.isAgentWorking()) {
      clearPingTimer();
      clearWarningTimer();
    }
  }, [aiState, clearPingTimer, clearWarningTimer]);

  const clearAll = useCallback(() => {
    clearPingTimer();
    clearWarningTimer();
    clearCountdownInterval();
    setIdleWarningTime(null);
  }, [clearPingTimer, clearWarningTimer, clearCountdownInterval]);

  const isAgentBusy = useCallback(
    () =>
      aiStateRef.current !== AIState.LISTENING ||
      classroomService.isAgentWorking(),
    []
  );

  // ---------- trigger pause ----------
  const triggerPause = useCallback(() => {
    clearAll();
    audioRecorderService.stop();
    audioPlayerService.stopAndClear();
    audioPlayerService.cleanup();
    classroomService.cleanup();
    setIsPaused(true);
    isPausedRef.current = true;
    onPauseChange?.(true);
  }, [clearAll, onPauseChange]);

  const startCountdown = useCallback((initialRemaining: number = 10) => {
    if (isAgentBusy()) return;
    if (countdownIntervalRef.current) return; // already running
    let remaining = initialRemaining;
    setIdleWarningTime(remaining);

    const tick = () => {
      if (isAgentBusy()) {
        clearAll();
        return;
      }
      remaining -= 1;
      if (remaining <= 0) {
        countdownIntervalRef.current = null;
        setIdleWarningTime(null);
        triggerPause();
      } else {
        setIdleWarningTime(remaining);
        countdownIntervalRef.current = setTimeout(tick, 1000);
      }
    };

    countdownIntervalRef.current = setTimeout(tick, 1000);
  }, [triggerPause, isAgentBusy, clearAll]);

  const scheduleTimers = useCallback(() => {
    clearPingTimer();
    clearWarningTimer();

    // Don't run idle timers if warning countdown is already active, audio is playing, session is paused/completed, or background task is running
    if (
      countdownIntervalRef.current ||
      isAudioPlayingRef.current ||
      isAgentBusy() ||
      isPausedRef.current ||
      isCompletedRef.current
    ) {
      return;
    }

    const now = Date.now();
    const alreadyElapsed = now - idleStartRef.current;

    const pingDelayMs = pingTimeoutSecondsRef.current * 1000;
    const warningDelayMs = Math.max(0, (sessionTimeoutSecondsRef.current - 10) * 1000);
    const totalTimeoutMs = sessionTimeoutSecondsRef.current * 1000;

    // Check if total session idle timeout is already exhausted
    if (alreadyElapsed >= totalTimeoutMs) {
      triggerPause();
      return;
    }

    // Schedule or start warning countdown
    if (alreadyElapsed >= warningDelayMs) {
      const remainingSeconds = Math.max(1, Math.min(10, Math.ceil((totalTimeoutMs - alreadyElapsed) / 1000)));
      startCountdown(remainingSeconds);
    } else {
      const warningRemaining = warningDelayMs - alreadyElapsed;
      warningTimerRef.current = setTimeout(() => {
        if (isAgentBusy()) return;
        if (isAudioPlayingRef.current) {
          // If audio is actively playing at the warning threshold, retry in 1 second
          warningTimerRef.current = setTimeout(() => {
            if (!isAudioPlayingRef.current && !isAgentBusy()) {
              const currentElapsed = Date.now() - idleStartRef.current;
              const currentTimeoutMs = sessionTimeoutSecondsRef.current * 1000;
              if (currentElapsed >= currentTimeoutMs) {
                triggerPause();
              } else {
                const rem = Math.max(1, Math.min(10, Math.ceil((currentTimeoutMs - currentElapsed) / 1000)));
                startCountdown(rem);
              }
            }
          }, 1000);
          return;
        }
        startCountdown(10);
      }, warningRemaining);
    }

    // Schedule idle ping (if not already sent in this idle window)
    if (!hasPingedRef.current) {
      if (alreadyElapsed >= pingDelayMs) {
        hasPingedRef.current = true;
        isIdlePingTurnRef.current = true;
        classroomService.sendIdlePing().catch((err) => {
          console.warn('[Classroom] Failed to send idle ping:', err);
        });
      } else {
        const pingRemaining = pingDelayMs - alreadyElapsed;
        pingTimerRef.current = setTimeout(() => {
          if (isAudioPlayingRef.current || hasPingedRef.current || isAgentBusy()) return;
          hasPingedRef.current = true;
          isIdlePingTurnRef.current = true;
          classroomService.sendIdlePing().catch((err) => {
            console.warn('[Classroom] Failed to send idle ping:', err);
          });
        }, pingRemaining);
      }
    }
  }, [clearPingTimer, clearWarningTimer, startCountdown, triggerPause, isAgentBusy]);

  // Reset idle clock on intentional USER activity
  const resetUserActivity = useCallback(() => {
    idleStartRef.current = Date.now();
    hasPingedRef.current = false;
    isIdlePingTurnRef.current = false;
    clearAll();
    scheduleTimers();
  }, [clearAll, scheduleTimers]);

  // Reschedule timers when timeout settings change
  useEffect(() => {
    if (aiStateRef.current === AIState.LISTENING && !isPausedRef.current && !isCompletedRef.current) {
      scheduleTimers();
    }
  }, [pingTimeoutSeconds, sessionTimeoutSeconds, scheduleTimers]);

  // Subscribe to TTS Audio Playback state & Speech state
  useEffect(() => {
    const unsubPlayer = audioPlayerService.subscribePlaying((isPlaying) => {
      const wasPlaying = prevIsPlayingRef.current;
      prevIsPlayingRef.current = isPlaying;
      isAudioPlayingRef.current = isPlaying;

      if (isPlaying) {
        // While audio is actively playing, avoid showing the warning countdown over speech
        clearAll();
      } else if (wasPlaying) {
        // Audio playback completed (transition from true to false)
        if (isIdlePingTurnRef.current) {
          // This was the AI delivering an idle ping check-in. The user is STILL idle!
          // DO NOT reset idleStartRef or hasPingedRef. Continue the countdown from the original user idle timestamp.
          if (aiStateRef.current === AIState.LISTENING && !isPausedRef.current && !isCompletedRef.current) {
            scheduleTimers();
          }
        } else {
          // This was the AI answering a normal user question.
          // Ball is back in the user's court, so start idle tracking from when the AI finished answering.
          idleStartRef.current = Date.now();
          hasPingedRef.current = false;
          if (aiStateRef.current === AIState.LISTENING && !isPausedRef.current && !isCompletedRef.current) {
            scheduleTimers();
          }
        }
      }
    });

    const unsubRecorder = typeof audioRecorderService.subscribeSpeechState === 'function'
      ? audioRecorderService.subscribeSpeechState((isSpeaking) => {
          if (isSpeaking) {
            resetUserActivity();
          }
        })
      : () => {};

    return () => {
      unsubPlayer();
      unsubRecorder();
    };
  }, [clearAll, resetUserActivity, scheduleTimers]);

  // Reset idle clock on intentional user interaction (click, touch, keydown)
  // pointermove and scroll are intentionally omitted so passive cursor movement does not prevent auto-pause
  useEffect(() => {
    if (isCompleted || isPaused) return;

    let lastInteractionTime = Date.now();

    const handleUserActivity = () => {
      const now = Date.now();
      // Throttle user activity resets to once per 500ms
      if (now - lastInteractionTime > 500) {
        lastInteractionTime = now;
        resetUserActivity();
      }
    };

    window.addEventListener('pointerdown', handleUserActivity, { passive: true });
    window.addEventListener('keydown', handleUserActivity, { passive: true });
    window.addEventListener('touchstart', handleUserActivity, { passive: true });

    const handleVisibilityChange = () => {
      if (document.hidden && !isPausedRef.current && !isCompletedRef.current) {
        triggerPause();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('pointerdown', handleUserActivity);
      window.removeEventListener('keydown', handleUserActivity);
      window.removeEventListener('touchstart', handleUserActivity);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isCompleted, isPaused, resetUserActivity, triggerPause]);

  // React to new USER transcript messages
  const lastTranscriptIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (transcripts.length === 0) return;
    const last = transcripts[transcripts.length - 1];
    if (last.id === lastTranscriptIdRef.current) return;
    lastTranscriptIdRef.current = last.id;

    if (last.sender === 'user') {
      // Synchronize external idle timers with the new user transcript.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      resetUserActivity();
    }
  }, [transcripts, resetUserActivity]);

  // Respond to aiState changes
  useEffect(() => {
    if (isCompleted || isPaused) {
      // Clear the external countdown when this session stops.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      clearAll();
      return;
    }

    if (aiState === AIState.LISTENING) {
      if (!isIdlePingTurnRef.current) {
        idleStartRef.current = Date.now();
        hasPingedRef.current = false;
      }
      scheduleTimers();
    } else {
      clearAll();
    }


    return () => {
      clearPingTimer();
      clearWarningTimer();
    };
  }, [aiState, isCompleted, isPaused, clearAll, clearPingTimer, clearWarningTimer, scheduleTimers]);

  const resumeSession = useCallback(() => {
    clearAll();
    setIsPaused(false);
    isPausedRef.current = false;
    onPauseChange?.(false);
    resetUserActivity();

    classroomService.initializeLiveSession(sessionId);
    classroomService.sendIdlePing().catch((err) => {
      console.warn('[Classroom] Failed to send resume ping:', err);
    });
  }, [sessionId, clearAll, resetUserActivity, onPauseChange]);

  const onStayActive = useCallback(() => {
    resetUserActivity();
  }, [resetUserActivity]);

  return {
    isPaused,
    idleWarningTime,
    resumeSession,
    onStayActive,
    resetUserActivity,
  };
};
