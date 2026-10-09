import { renderHook, act } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { useAutoPause } from '../useAutoPause';
import { AIState } from '../../interfaces/classroom.interface';
import { classroomService } from '../../services/classroom.service';
import { audioRecorderService } from '../../services/audio_recorder.service';
import { audioPlayerService } from '../../services/audio_player.service';

vi.mock('../../services/classroom.service', () => ({
  classroomService: {
    isAgentWorking: vi.fn().mockReturnValue(false),
    sendIdlePing: vi.fn().mockResolvedValue(undefined),
    initializeLiveSession: vi.fn(),
    cleanup: vi.fn(),
  },
}));

vi.mock('../../services/audio_recorder.service', () => ({
  audioRecorderService: {
    stop: vi.fn(),
    subscribeSpeechState: vi.fn().mockReturnValue(() => {}),
  },
}));

vi.mock('../../services/audio_player.service', () => ({
  audioPlayerService: {
    stopAndClear: vi.fn(),
    cleanup: vi.fn(),
    subscribePlaying: vi.fn().mockReturnValue(() => {}),
  },
}));

/** Advance both fake timers and system clock by the given ms. */
const advanceTime = (ms: number) => {
  vi.setSystemTime(Date.now() + ms);
  vi.advanceTimersByTime(ms);
};

describe('useAutoPause workflow', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'setInterval', 'clearTimeout', 'clearInterval', 'Date'] });
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('keeps activity and warning timers disabled throughout agent work', () => {
    const { result } = renderHook(() => useAutoPause({sessionId:'test',aiState:AIState.THINKING,isCompleted:false,transcripts:[],pingTimeoutSeconds:2,sessionTimeoutSeconds:15}));
    act(() => { advanceTime(1000); window.dispatchEvent(new Event('pointerdown')); advanceTime(60000); });
    expect(classroomService.sendIdlePing).not.toHaveBeenCalled();
    expect(result.current.isPaused).toBe(false);
    expect(result.current.idleWarningTime).toBeNull();
  });
  it('does not ping when the stream remains active after an interim listening state', () => {
    vi.mocked(classroomService.isAgentWorking).mockReturnValue(true);
    renderHook(() => useAutoPause({sessionId:'test',aiState:AIState.LISTENING,isCompleted:false,transcripts:[],pingTimeoutSeconds:2,sessionTimeoutSeconds:15}));
    act(() => advanceTime(60000));
    expect(classroomService.sendIdlePing).not.toHaveBeenCalled();
    vi.mocked(classroomService.isAgentWorking).mockReturnValue(false);
  });
  it('triggers idle ping after pingTimeoutSeconds when AI is LISTENING', () => {
    const { result } = renderHook(() =>
      useAutoPause({
        sessionId: 'test-session-id',
        aiState: AIState.LISTENING,
        isCompleted: false,
        transcripts: [],
        pingTimeoutSeconds: 8,
        sessionTimeoutSeconds: 25,
      })
    );

    expect(classroomService.sendIdlePing).not.toHaveBeenCalled();

    act(() => {
      advanceTime(8000);
    });

    expect(classroomService.sendIdlePing).toHaveBeenCalledTimes(1);
    expect(result.current.isPaused).toBe(false);
    expect(result.current.idleWarningTime).toBe(null);
  });

  it('shows 10-second idle warning countdown and pauses when session timeout is reached', () => {
    const { result, rerender } = renderHook(
      ({ state }) =>
        useAutoPause({
          sessionId: 'test-session-id',
          aiState: state,
          isCompleted: false,
          transcripts: [],
          pingTimeoutSeconds: 8,
          sessionTimeoutSeconds: 25,
        }),
      { initialProps: { state: AIState.LISTENING } }
    );

    // Step 1: Advance 8 seconds -> idle ping sent
    act(() => {
      advanceTime(8000);
    });
    expect(classroomService.sendIdlePing).toHaveBeenCalledTimes(1);

    // Simulate AI responding to idle ping and returning to LISTENING
    rerender({ state: AIState.THINKING });
    rerender({ state: AIState.LISTENING });

    // Step 2: Advance to warning boundary (25 - 10 - 8 = 7s more since ping)
    // Note: Vitest's advanceTimersByTime processes newly-created timers in the same
    // batch, so the countdown may have already ticked a few times by the time we assert.
    act(() => {
      advanceTime(6999);
    });
    act(() => {
      advanceTime(1);
    });
    // idleWarningTime is between 1 and 10 (countdown started)
    expect(result.current.idleWarningTime).toBeGreaterThanOrEqual(1);
    expect(result.current.idleWarningTime).toBeLessThanOrEqual(10);
    const warningValueAtStart = result.current.idleWarningTime!;
    expect(result.current.isPaused).toBe(false);

    // Step 3 + 4: Advance enough time for the full countdown to exhaust and session to pause
    act(() => {
      advanceTime(15000); // more than enough to exhaust countdown from any starting point
    });
    expect(result.current.idleWarningTime).toBe(null);
    expect(result.current.isPaused).toBe(true);
    expect(audioRecorderService.stop).toHaveBeenCalled();
    expect(audioPlayerService.stopAndClear).toHaveBeenCalled();
    expect(classroomService.cleanup).toHaveBeenCalled();
  });

  it('resumes session and sends resume check-in ping without triggering duplicate idle ping', () => {
    const { result, rerender } = renderHook(
      ({ state }) =>
        useAutoPause({
          sessionId: 'test-session-id',
          aiState: state,
          isCompleted: false,
          transcripts: [],
          pingTimeoutSeconds: 8,
          sessionTimeoutSeconds: 25,
        }),
      { initialProps: { state: AIState.LISTENING } }
    );

    // Advance through ping and timeout to trigger pause
    act(() => {
      advanceTime(8000);
    });
    rerender({ state: AIState.THINKING });
    rerender({ state: AIState.LISTENING });
    act(() => {
      advanceTime(17000); // 7s until warning + 10s countdown
    });
    expect(result.current.isPaused).toBe(true);

    vi.clearAllMocks();

    // Call resumeSession
    act(() => {
      result.current.resumeSession();
    });

    expect(result.current.isPaused).toBe(false);
    expect(result.current.idleWarningTime).toBe(null);
    expect(classroomService.initializeLiveSession).toHaveBeenCalledWith('test-session-id');
    expect(classroomService.sendIdlePing).toHaveBeenCalledTimes(1);

    // After resume the activity clock is reset. Advancing 8s should NOT send another idle ping
    // because the resume ping already counts as recent activity and hasPingedRef reset to false.
    // But since the resume ping itself marked activity at t=now, we need 8s before another fires.
    vi.clearAllMocks();
    act(() => {
      // Advance only 7 seconds — should not send another ping yet
      advanceTime(7000);
    });
    expect(classroomService.sendIdlePing).not.toHaveBeenCalled();
  });

  it('staying active clears the warning and resets idle state', () => {
    const { result, rerender } = renderHook(
      ({ state }) =>
        useAutoPause({
          sessionId: 'test-session-id',
          aiState: state,
          isCompleted: false,
          transcripts: [],
          pingTimeoutSeconds: 8,
          sessionTimeoutSeconds: 25,
        }),
      { initialProps: { state: AIState.LISTENING } }
    );

    act(() => {
      advanceTime(8000);
    });
    rerender({ state: AIState.THINKING });
    rerender({ state: AIState.LISTENING });
    act(() => {
      advanceTime(6999);
    });
    act(() => {
      advanceTime(1);
    });
    // Warning countdown has started (value between 1 and 10)
    expect(result.current.idleWarningTime).toBeGreaterThanOrEqual(1);
    expect(result.current.idleWarningTime).toBeLessThanOrEqual(10);

    // User clicks "Stay Active"
    act(() => {
      result.current.onStayActive();
    });
    expect(result.current.idleWarningTime).toBe(null);
    expect(result.current.isPaused).toBe(false);
  });
});
