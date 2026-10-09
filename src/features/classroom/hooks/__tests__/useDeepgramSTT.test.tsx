import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useDeepgramSTT } from '../useDeepgramSTT';
import { SpeechLanguage, STT_CONSTANTS } from '../../interfaces/stt.interface';
import { audioPlayerService } from '../../services/audio_player.service';
import { deepgramSTTService } from '../../services/stt/deepgram_stt.service';

describe('useDeepgramSTT Hook', () => {
  it('keeps speech input available during silent background work and gates only audible playback', () => {
    let onPlayback: ((playing: boolean) => void) | undefined;
    const unsubscribe = vi.fn();
    const subscription = vi.spyOn(audioPlayerService, 'subscribePlaying').mockImplementation((callback) => {
      onPlayback = callback;
      return unsubscribe;
    });
    const playing = vi.spyOn(audioPlayerService, 'getIsPlaying').mockReturnValue(false);
    const gate = vi.spyOn(deepgramSTTService, 'setAiSpeaking').mockImplementation(() => {});
    const {unmount} = renderHook(() => useDeepgramSTT());
    expect(gate).toHaveBeenLastCalledWith(false);
    act(() => onPlayback?.(true));
    expect(gate).toHaveBeenLastCalledWith(true);
    act(() => onPlayback?.(false));
    expect(gate).toHaveBeenLastCalledWith(false);
    unmount();
    expect(unsubscribe).toHaveBeenCalled();
    subscription.mockRestore(); playing.mockRestore(); gate.mockRestore();
  });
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
      expect.stringContaining('Device unavailable')
    );
  });
});
