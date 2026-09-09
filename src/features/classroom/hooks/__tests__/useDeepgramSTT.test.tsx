import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useDeepgramSTT } from '../useDeepgramSTT';
import { SpeechLanguage, STT_CONSTANTS } from '../../interfaces/stt.interface';

describe('useDeepgramSTT Hook', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('defaults to English when no initial language or localStorage is set', () => {
    const { result } = renderHook(() => useDeepgramSTT());
    expect(result.current.selectedLanguage).toBe(SpeechLanguage.ENGLISH);
    expect(result.current.selectedLanguageOption.shortLabel).toBe('EN');
  });

  it('initializes from localStorage if valid language is saved', () => {
    localStorage.setItem(STT_CONSTANTS.STORAGE_KEY, SpeechLanguage.ARABIC);
    const { result } = renderHook(() => useDeepgramSTT());
    expect(result.current.selectedLanguage).toBe(SpeechLanguage.ARABIC);
    expect(result.current.selectedLanguageOption.shortLabel).toBe('AR');
  });

  it('persists language selection to localStorage when selectLanguage is called', () => {
    const { result } = renderHook(() => useDeepgramSTT());
    
    act(() => {
      result.current.selectLanguage(SpeechLanguage.SPANISH);
    });

    expect(result.current.selectedLanguage).toBe(SpeechLanguage.SPANISH);
    expect(result.current.selectedLanguageOption.shortLabel).toBe('ES');
    expect(localStorage.getItem(STT_CONSTANTS.STORAGE_KEY)).toBe(SpeechLanguage.SPANISH);
  });

  it('toggles and closes language menu state cleanly', () => {
    const { result } = renderHook(() => useDeepgramSTT());
    expect(result.current.isLangMenuOpen).toBe(false);

    act(() => {
      result.current.toggleLangMenu();
    });
    expect(result.current.isLangMenuOpen).toBe(true);

    act(() => {
      result.current.closeLangMenu();
    });
    expect(result.current.isLangMenuOpen).toBe(false);
  });

  it('triggers warning alert and notifies onError when STT fails', async () => {
    const onErrorMock = vi.fn();
    const { result } = renderHook(() => useDeepgramSTT({ onError: onErrorMock }));

    // Mock startTurn failure
    if (!navigator.mediaDevices) {
      Object.defineProperty(navigator, 'mediaDevices', {
        value: { getUserMedia: vi.fn() },
        configurable: true,
      });
    }
    vi.spyOn(navigator.mediaDevices, 'getUserMedia').mockRejectedValueOnce(new Error('Device unavailable'));

    let started = true;
    await act(async () => {
      started = await result.current.startTurn();
    });

    expect(started).toBe(false);
    expect(result.current.isRecording).toBe(false);
    expect(onErrorMock).toHaveBeenCalledWith(
      expect.stringContaining('high demand')
    );
  });
});
