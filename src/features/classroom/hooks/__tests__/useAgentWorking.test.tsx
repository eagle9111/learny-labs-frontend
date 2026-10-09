import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { postStreamRequest } from '@/core/apis/api_helpers';
import { classroomService } from '../../services/classroom.service';
import { deepgramSTTService } from '../../services/stt/deepgram_stt.service';
import { useAgentWorking } from '../useAgentWorking';
import { useDeepgramSTT } from '../useDeepgramSTT';

vi.mock('@/core/apis/api_helpers', () => ({ postStreamRequest: vi.fn(), formatApiUrl: (path: string) => path }));
vi.mock('../../services/audio_player.service', () => ({ audioPlayerService: {
  stopAndClear: vi.fn(), getIsPlaying: () => false, subscribePlaying: () => () => {},
} }));
vi.mock('@/core/store/tokenBudgetStore', () => ({ useTokenBudgetStore: { getState: () => ({
  fetchBudget: vi.fn().mockResolvedValue(undefined), setBudgetInfo: vi.fn(),
}) } }));

beforeEach(() => { vi.clearAllMocks(); classroomService.initializeLiveSession('test-session'); });
afterEach(() => { classroomService.cleanup(); vi.restoreAllMocks(); });

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(done => { resolve = done; });
  return { promise, resolve };
}

describe('reactive request completion and microphone gate', () => {
  it('releases the speech gate on turn_complete even if EOF and transport cancellation stall', async () => {
    const response = deferred<Response>();
    const cancellation = deferred<void>();
    const cancel = vi.fn(() => cancellation.promise);
    vi.mocked(postStreamRequest).mockReturnValueOnce(response.promise);
    const gate = vi.spyOn(deepgramSTTService, 'setAiThinking').mockImplementation(() => {});
    const { result, unmount } = renderHook(() => {
      const working = useAgentWorking();
      useDeepgramSTT({ isAiThinking: working });
      return working;
    });
    let work!: Promise<void>;
    act(() => { work = classroomService.sendUserText('First spoken question'); });
    expect(result.current).toBe(true);
    expect(gate).toHaveBeenLastCalledWith(true);
    await act(async () => {
      response.resolve(new Response(new ReadableStream({
        start(controller) {
          controller.enqueue(new TextEncoder().encode('data: {"type":"turn_complete"}\n\n'));
        }, cancel,
      })));
      await Promise.resolve(); await Promise.resolve();
    });
    expect(cancel).toHaveBeenCalledOnce();
    expect(result.current).toBe(false);
    expect(gate).toHaveBeenLastCalledWith(false);
    await act(async () => { cancellation.resolve(); await work; });
    unmount();
  });

  it('updates subscribers on interruption without requiring a page refresh', async () => {
    const pending = deferred<Response>();
    vi.mocked(postStreamRequest).mockReturnValueOnce(pending.promise);
    const { result, unmount } = renderHook(useAgentWorking);
    let work!: Promise<void>;
    act(() => { work = classroomService.sendUserText('A question'); });
    expect(result.current).toBe(true);
    act(() => classroomService.interruptCurrentResponse());
    expect(result.current).toBe(false);
    await act(async () => { pending.resolve(new Response(null)); await work; });
    expect(result.current).toBe(false);
    unmount();
  });
});
