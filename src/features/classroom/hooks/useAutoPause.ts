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
  agentMode?: string;
}

export const useAutoPause = ({
  sessionId,
  aiState,
  isCompleted,
  transcripts,
  pingTimeoutSeconds = 20,
  sessionTimeoutSeconds = 100,
  agentMode = 'normal',
}: UseAutoPauseProps) => {
  const [isPaused, setIsPaused] = useState(false);
  const [idleWarningTime, setIdleWarningTime] = useState<number | null>(null);
  const isAudioPlayingRef = useRef<boolean>(false);

  // ---------- timer handles ----------
  const pingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const warningTimerRef = useRef<NodeJS.Timeout | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Whether we have already sent the idle ping in this idle window.
  const hasPingedRef = useRef(false);

  // ---------- clear helpers ----------
  const clearPingTimer = () => {
    if (pingTimerRef.current) { clearTimeout(pingTimerRef.current); pingTimerRef.current = null; }
  };
  const clearWarningTimer = () => {
    if (warningTimerRef.current) { clearTimeout(warningTimerRef.current); warningTimerRef.current = null; }
  };
  const clearCountdownInterval = () => {
    if (countdownIntervalRef.current) { clearTimeout(countdownIntervalRef.current); countdownIntervalRef.current = null; }
  };

  const clearAll = useCallback(() => {
    clearPingTimer();
    clearWarningTimer();
    clearCountdownInterval();
    setIdleWarningTime(null);
  }, []);

  // ---------- trigger pause ----------
  const triggerPause = useCallback(() => {
    clearAll();
    audioRecorderService.stop();
    audioPlayerService.stopAndClear();
    audioPlayerService.cleanup();
    classroomService.cleanup();
    setIsPaused(true);
  }, [clearAll]);

  // ---------- countdown ----------
  const startCountdown = useCallback(() => {
    if (countdownIntervalRef.current) return; // already running
    let remaining = 10;
    setIdleWarningTime(remaining);

    const tick = () => {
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
  }, [triggerPause]);

  const idleStartRef = useRef<number>(Date.now());

  const scheduleTimers = useCallback(() => {
    clearPingTimer();
    clearWarningTimer();
    // Don't run idle timers if audio is playing or session is paused/completed
    if (countdownIntervalRef.current || isAudioPlayingRef.current) return;

    const now = Date.now();
    const alreadyElapsed = now - idleStartRef.current;

    const pingDelayMs = agentMode === 'auto' ? 150 : pingTimeoutSeconds * 1000;
    const warningDelayMs = Math.max(0, (sessionTimeoutSeconds - 10) * 1000);

    // Schedule ping (if not already sent)
    if (!hasPingedRef.current) {
      const remaining = Math.max(0, pingDelayMs - alreadyElapsed);
      pingTimerRef.current = setTimeout(() => {
        if (isAudioPlayingRef.current) return;
        hasPingedRef.current = true;
        classroomService.sendIdlePing().catch((err) => {
          console.warn('[Classroom] Failed to send idle ping:', err);
        });
      }, remaining);
    }

    // Schedule warning countdown
    const warningRemaining = Math.max(0, warningDelayMs - alreadyElapsed);
    warningTimerRef.current = setTimeout(() => {
      if (isAudioPlayingRef.current) return;
      startCountdown();
    }, warningRemaining);
  }, [pingTimeoutSeconds, sessionTimeoutSeconds, startCountdown]);

  // Subscribe to TTS Audio Playback state
  useEffect(() => {
    const unsubPlayer = audioPlayerService.subscribePlaying((isPlaying) => {
      isAudioPlayingRef.current = isPlaying;
      if (isPlaying) {
        // Audio is actively playing! Freeze idle timer and refresh timestamp
        idleStartRef.current = Date.now();
        hasPingedRef.current = false;
        clearAll();
      } else {
        // Audio stopped playing! Reset idle clock from now
        idleStartRef.current = Date.now();
        if (aiState === AIState.LISTENING) {
          scheduleTimers();
        }
      }
    });
    return () => {
      unsubPlayer();
    };
  }, [aiState, clearAll, scheduleTimers]);

  // Reset idle clock on user interaction (mouse move, scroll, click, touch, keydown)
  useEffect(() => {
    if (isCompleted || isPaused) return;

    let lastInteractionTime = Date.now();

    const handleUserActivity = () => {
      const now = Date.now();
      // Throttle user activity resets to once per second
      if (now - lastInteractionTime > 1000) {
        lastInteractionTime = now;
        idleStartRef.current = now;
        hasPingedRef.current = false;

        // If a warning countdown was running, cancel it
        if (countdownIntervalRef.current) {
          clearCountdownInterval();
          setIdleWarningTime(null);
        }
        if (aiState === AIState.LISTENING && !isAudioPlayingRef.current) {
          scheduleTimers();
        }
      }
    };

    window.addEventListener('pointermove', handleUserActivity, { passive: true });
    window.addEventListener('pointerdown', handleUserActivity, { passive: true });
    window.addEventListener('keydown', handleUserActivity, { passive: true });
    window.addEventListener('touchstart', handleUserActivity, { passive: true });
    window.addEventListener('scroll', handleUserActivity, { passive: true });

    return () => {
      window.removeEventListener('pointermove', handleUserActivity);
      window.removeEventListener('pointerdown', handleUserActivity);
      window.removeEventListener('keydown', handleUserActivity);
      window.removeEventListener('touchstart', handleUserActivity);
      window.removeEventListener('scroll', handleUserActivity);
    };
  }, [aiState, isCompleted, isPaused, scheduleTimers]);

  // React to new USER transcript messages
  const lastTranscriptIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (transcripts.length === 0) return;
    const last = transcripts[transcripts.length - 1];
    if (last.id === lastTranscriptIdRef.current) return;
    lastTranscriptIdRef.current = last.id;

    if (last.sender === 'user') {
      idleStartRef.current = Date.now();
      hasPingedRef.current = false;
      clearAll();
      scheduleTimers();
    }
  }, [transcripts, clearAll, scheduleTimers]);

  // Respond to aiState changes
  useEffect(() => {
    if (isCompleted || isPaused) {
      clearAll();
      return;
    }

    if (aiState === AIState.LISTENING) {
      if (!hasPingedRef.current || idleStartRef.current === 0) {
        idleStartRef.current = Date.now();
      }
      scheduleTimers();
    } else {
      clearPingTimer();
      clearWarningTimer();
    }

    return () => {
      clearPingTimer();
      clearWarningTimer();
    };
  }, [aiState, isCompleted, isPaused, scheduleTimers]);

  const resumeSession = useCallback(() => {
    clearAll();
    idleStartRef.current = Date.now();
    hasPingedRef.current = false;
    setIsPaused(false);

    classroomService.initializeLiveSession(sessionId);
    classroomService.sendIdlePing().catch((err) => {
      console.warn('[Classroom] Failed to send resume ping:', err);
    });
    scheduleTimers();
  }, [sessionId, clearAll, scheduleTimers]);

  const onStayActive = useCallback(() => {
    idleStartRef.current = Date.now();
    hasPingedRef.current = false;
    clearAll();
    scheduleTimers();
  }, [clearAll, scheduleTimers]);

  return {
    isPaused,
    idleWarningTime,
    resumeSession,
    onStayActive,
  };
};
