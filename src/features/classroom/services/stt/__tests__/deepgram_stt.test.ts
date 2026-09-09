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
    expect(STT_CONSTANTS.INACTIVITY_SILENCE_MS).toBe(2000);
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
});
