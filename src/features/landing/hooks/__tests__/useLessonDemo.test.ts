import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useLessonDemo } from '../useLessonDemo';
describe('scripted lesson playback', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
  });
  afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });
  it('pauses, steps back, completes and replays without making model calls', () => {
    const modelRequest = vi.fn(); vi.stubGlobal('fetch', modelRequest);
    const { result } = renderHook(() => useLessonDemo());
    act(() => result.current.toggle());
    act(() => vi.advanceTimersByTime(8000));
    expect(result.current.step).toBe(1);
    act(() => result.current.toggle());
    act(() => vi.advanceTimersByTime(16000));
    expect(result.current.step).toBe(1);
    act(() => result.current.back());
    expect(result.current.step).toBe(0);
    act(() => result.current.replay());
    for (let step = 0; step < 4; step++) act(() => vi.advanceTimersByTime(8000));
    expect(result.current.completed).toBe(true);
    expect(result.current.playing).toBe(false);
    act(() => result.current.replay());
    expect(result.current.completed).toBe(false);
    expect(result.current.step).toBe(0);
    expect(modelRequest).not.toHaveBeenCalled();
  });
  it('resets the lesson when a new topic is selected', () => {
    const { result } = renderHook(() => useLessonDemo());
    act(() => result.current.selectLesson(2));
    act(() => vi.advanceTimersByTime(8000));
    act(() => result.current.selectLesson(1));
    expect(result.current.lesson.id).toBe('history');
    expect(result.current.step).toBe(0);
    expect(result.current.playing).toBe(true);
  });
  it('does not automatically animate the hero for reduced-motion users', () => {
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
    const { result } = renderHook(() => useLessonDemo(true));
    act(() => vi.advanceTimersByTime(30000));
    expect(result.current.playing).toBe(false);
    expect(result.current.step).toBe(0);
    expect(result.current.lesson.id).toBe('language');
  });
});
