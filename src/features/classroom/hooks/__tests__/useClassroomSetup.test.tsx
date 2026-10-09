import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AIState } from '../../interfaces/classroom.interface';
import { useClassroomSetup } from '../useClassroomSetup';

const listeners = vi.hoisted(() => new Set<(state: AIState) => void>());
vi.mock('../../services/classroom.service', () => ({
  classroomService: {
    subscribeState: (listener: (state: AIState) => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  },
}));

function deferred() {
  let resolve!: () => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<void>((done, fail) => { resolve = done; reject = fail; });
  return { promise, resolve, reject };
}
function emit(state: AIState) { act(() => listeners.forEach(listener => listener(state))); }

describe('initial classroom preparation', () => {
  beforeEach(() => listeners.clear());

  it('keeps the loader through connection and a slow first thinking turn', async () => {
    const { result } = renderHook(() => useClassroomSetup('session-1'));
    const request = deferred();
    expect(result.current.isSettingUpEnvironment).toBe(true);
    emit(AIState.LISTENING);
    expect(result.current.isSettingUpEnvironment).toBe(true);
    let turn!: Promise<void>;
    act(() => { turn = result.current.runInitialTurn(() => request.promise); });
    emit(AIState.THINKING);
    expect(result.current.isSettingUpEnvironment).toBe(true);
    emit(AIState.SPEAKING);
    expect(result.current.isSettingUpEnvironment).toBe(false);
    emit(AIState.THINKING);
    expect(result.current.isSettingUpEnvironment).toBe(false);
    await act(async () => { request.resolve(); await turn; });
  });

  it('dismisses when the first request finishes without speech', async () => {
    const { result } = renderHook(() => useClassroomSetup('session-1'));
    await act(async () => result.current.runInitialTurn(async () => {}));
    expect(result.current.isSettingUpEnvironment).toBe(false);
  });

  it('dismisses on failure so the existing error message is accessible', async () => {
    const { result } = renderHook(() => useClassroomSetup('session-1'));
    await act(async () => {
      await expect(result.current.runInitialTurn(async () => { throw new Error('Network error'); })).rejects.toThrow('Network error');
    });
    expect(result.current.isSettingUpEnvironment).toBe(false);
  });

  it('resets for a different session and ignores the old request finishing', async () => {
    const { result, rerender } = renderHook(({id}) => useClassroomSetup(id), {initialProps:{id:'session-1'}});
    const old = deferred();
    let oldTurn!: Promise<void>;
    act(() => { oldTurn = result.current.runInitialTurn(() => old.promise); });
    rerender({id:'session-2'});
    await act(async () => { old.resolve(); await oldTurn; });
    expect(result.current.isSettingUpEnvironment).toBe(true);
    await act(async () => result.current.runInitialTurn(async () => {}));
    expect(result.current.isSettingUpEnvironment).toBe(false);
  });
});
