import { useState, useEffect, useCallback, useRef } from 'react';
import { AIState } from '../interfaces/classroom.interface';
import { classroomService } from '../services/classroom.service';
import { audioRecorderService } from '../services/audio_recorder.service';
import { audioPlayerService } from '../services/audio_player.service';
import { TranscriptMessage } from '../interfaces/classroom.interface';

interface UseAutoPauseProps {
  sessionId: string;
  aiState: AIState;
  isCompleted: boolean;
  transcripts: TranscriptMessage[];
  pingTimeoutSeconds?: number;
  sessionTimeoutSeconds?: number;
}

export const useAutoPause = ({
  sessionId,
  aiState,
  isCompleted,
  transcripts,
  pingTimeoutSeconds = 8,
  sessionTimeoutSeconds = 25,
}: UseAutoPauseProps) => {
  const [isPaused, setIsPaused] = useState(false);
  const [idleWarningTime, setIdleWarningTime] = useState<number | null>(null);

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

    // First tick after 1 second
    countdownIntervalRef.current = setTimeout(tick, 1000);
  }, [triggerPause]);

  // ---------- schedule idle timers (called each time AI returns to LISTENING) ----------

  /**
   * "Remaining" delays from when we start tracking.
   * We use refs to remember how much time was already consumed when AI was
   * speaking (THINKING/SPEAKING), so we subtract that elapsed time.
   *
   * Strategy:
   *  - On first LISTENING: schedule ping at pingMs, warning at (sessionMs - 10s)
   *  - On subsequent LISTENING (after AI spoke): subtract elapsed time (recorded
   *    via idleStartRef) to get remaining delays and reschedule.
   */
  const idleStartRef = useRef<number>(0);   // Date.now() when idle window began
  const listeningStartRef = useRef<number>(0); // Date.now() when AI returned to LISTENING

  const scheduleTimers = useCallback(() => {
    clearPingTimer();
    clearWarningTimer();
    // Don't clear countdown if already running.
    if (countdownIntervalRef.current) return;

    const now = Date.now();
    // How many ms of silence have already elapsed in this idle window
    const alreadyElapsed = now - idleStartRef.current;

    const pingDelayMs = pingTimeoutSeconds * 1000;
    const warningDelayMs = (sessionTimeoutSeconds - 10) * 1000;

    // Schedule ping (if not already sent)
    if (!hasPingedRef.current) {
      const remaining = Math.max(0, pingDelayMs - alreadyElapsed);
      pingTimerRef.current = setTimeout(() => {
        hasPingedRef.current = true;
        classroomService.sendIdlePing().catch((err) => {
          console.warn('[Classroom] Failed to send idle ping:', err);
        });
      }, remaining);
    }

    // Schedule warning countdown
    const warningRemaining = Math.max(0, warningDelayMs - alreadyElapsed);
    warningTimerRef.current = setTimeout(() => {
      startCountdown();
    }, warningRemaining);
  }, [pingTimeoutSeconds, sessionTimeoutSeconds, startCountdown]);

  // ---------- react to new USER transcript messages = user activity ----------
  const lastTranscriptIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (transcripts.length === 0) return;
    const last = transcripts[transcripts.length - 1];
    if (last.id === lastTranscriptIdRef.current) return;
    lastTranscriptIdRef.current = last.id;

    // ONLY user messages reset the idle clock and ping state!
    // AI check-in responses to idle pings should NOT reset the user's idle clock.
    if (last.sender === 'user') {
      idleStartRef.current = Date.now();
      hasPingedRef.current = false;
      clearAll();
      scheduleTimers();
    }
  }, [transcripts, clearAll, scheduleTimers]);

  // ---------- main effect: respond to aiState changes ----------
  useEffect(() => {
    if (isCompleted || isPaused) {
      clearAll();
      return;
    }

    if (aiState === AIState.LISTENING) {
      // If AI just finished a normal turn (hasPingedRef is false),
      // reset idle clock so user gets the full pingTimeout starting from when AI finished speaking.
      if (!hasPingedRef.current || idleStartRef.current === 0) {
        idleStartRef.current = Date.now();
      }
      scheduleTimers();
    } else {
      // AI is busy (THINKING / SPEAKING). Clear pending ping/warning timers while AI speaks.
      clearPingTimer();
      clearWarningTimer();
    }

    return () => {
      clearPingTimer();
      clearWarningTimer();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiState, isCompleted, isPaused, scheduleTimers]);

  // ---------- public actions ----------

  const resumeSession = useCallback(() => {
    clearAll();
    // Reset idle clock so resume doesn't immediately re-trigger countdown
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
    // Reset idle clock and clear all timers so idle tracking restarts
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
