import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { useSimulationPreview } from '../useSimulationPreview';
import { useQuizPreview, QUIZ_PREVIEW_DATA } from '../useQuizPreview';

describe('useSimulationPreview', () => {
  afterEach(() => {
    cleanup();
  });

  it('initializes with default standard length and classes', () => {
    const { result } = renderHook(() => useSimulationPreview());
    expect(result.current.sliderIndex).toBe(1);
    expect(result.current.lengthValue).toBe('1.2 m');
    expect(result.current.lengthClass).toBe('lengthMedium');
  });

  it('updates length when slider changes', () => {
    const { result } = renderHook(() => useSimulationPreview());
    act(() => {
      result.current.handleSliderChange({
        target: { value: '0' },
      } as React.ChangeEvent<HTMLInputElement>);
    });
    expect(result.current.sliderIndex).toBe(0);
    expect(result.current.lengthValue).toBe('0.8 m');
    expect(result.current.lengthClass).toBe('lengthShort');

    act(() => {
      result.current.handleSliderChange({
        target: { value: '3' },
      } as React.ChangeEvent<HTMLInputElement>);
    });
    expect(result.current.sliderIndex).toBe(3);
    expect(result.current.lengthValue).toBe('2.0 m');
    expect(result.current.lengthClass).toBe('lengthLong');
  });
});

describe('useQuizPreview', () => {
  afterEach(() => {
    cleanup();
  });

  it('initializes with first option selected', () => {
    const { result } = renderHook(() => useQuizPreview());
    expect(result.current.selectedIndex).toBe(0);
    expect(result.current.question).toBe(QUIZ_PREVIEW_DATA.question);
  });

  it('updates selected option on click', () => {
    const { result } = renderHook(() => useQuizPreview());
    act(() => {
      result.current.handleSelectOption(1);
    });
    expect(result.current.selectedIndex).toBe(1);
  });
});
