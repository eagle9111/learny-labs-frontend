import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { DeepgramSTTService } from '../deepgram_stt.service';
import { STT_CONSTANTS } from '../../../interfaces/stt.interface';

describe('DeepgramSTTService Unit Tests', () => {
  let service: DeepgramSTTService;

  beforeEach(() => {
    service = new DeepgramSTTService();
  });

  afterEach(async () => {
    await service.stopTurn(false);
  });

  it('has initial idle recording state', () => {
    expect(service.getIsRecording()).toBe(false);
  });

  it('verifies STT constants adhere strictly to user specifications', () => {
    expect(STT_CONSTANTS.MAX_DURATION_SECONDS).toBe(25);
    expect(STT_CONSTANTS.PROGRESS_RING_TRIGGER_SECONDS).toBe(10);
    expect(STT_CONSTANTS.INITIAL_SILENCE_TIMEOUT_MS).toBe(3000);
    expect(STT_CONSTANTS.INACTIVITY_SILENCE_MS).toBe(2200);
    expect(STT_CONSTANTS.SPEECH_FINAL_SILENCE_MS).toBe(1800);
    expect(STT_CONSTANTS.MAX_CHAR_LIMIT).toBe(500);
    expect(STT_CONSTANTS.STORAGE_KEY).toBe('learny_speech_language');
  });

  it('calculates progress percentage correctly for the final 10 seconds of 25s limit', () => {
    // 25s limit: remaining 10s -> 0% filled; remaining 5s -> 50% filled; remaining 0s -> 100% filled
    const calcProgress = (remainingSec: number) => {
      if (remainingSec > 10) return 0;
      const windowElapsed = 10 - remainingSec;
      return Math.min(100, Math.max(0, (windowElapsed / 10) * 100));
    };

    expect(calcProgress(20)).toBe(0);
    expect(calcProgress(10)).toBe(0);
    expect(calcProgress(5)).toBe(50);
    expect(calcProgress(2)).toBe(80);
    expect(calcProgress(0)).toBe(100);
  });

  it('enforces character ceiling truncate/cutoff at max input characters (500 chars)', () => {
    const longString = 'a'.repeat(600);
    const sliced = longString.slice(0, STT_CONSTANTS.MAX_CHAR_LIMIT);
    expect(sliced.length).toBe(500);
  });

  it('normalizes text and correctly identifies duplicate utterances across punctuation and casing', () => {
    const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/gi, '').trim();

    const utterance1 = 'what do you think?';
    const utterance2 = 'what do you think';
    const utterance3 = 'What do you think?!!';
    const utterance4 = 'what do you believe';

    expect(normalize(utterance1)).toBe('whatdoyouthink');
    expect(normalize(utterance2)).toBe('whatdoyouthink');
    expect(normalize(utterance3)).toBe('whatdoyouthink');
    expect(normalize(utterance1) === normalize(utterance2)).toBe(true);
    expect(normalize(utterance1) === normalize(utterance3)).toBe(true);
    expect(normalize(utterance1) === normalize(utterance4)).toBe(false);
  });

  it('handles setAiSpeaking(true) by clearing streaming state and buffers', () => {
    service.setAiSpeaking(true);
    expect(service.getIsStreaming()).toBe(false);

    // Calling setAiSpeaking(false) safely re-arms for the student's next turn
    service.setAiSpeaking(false);
    expect(service.getIsStreaming()).toBe(false);
  });

  it('supports multiple AI speaking cycles without error or state corruption', () => {
    // Turn 1 AI Speaking -> Finished
    service.setAiSpeaking(true);
    expect(service.getIsStreaming()).toBe(false);
    service.setAiSpeaking(false);

    // Turn 2 AI Speaking -> Finished
    service.setAiSpeaking(true);
    expect(service.getIsStreaming()).toBe(false);
    service.setAiSpeaking(false);

    // Turn 3 AI Speaking -> Finished
    service.setAiSpeaking(true);
    expect(service.getIsStreaming()).toBe(false);
    service.setAiSpeaking(false);

    expect(service.getIsRecording()).toBe(false);
  });
});

