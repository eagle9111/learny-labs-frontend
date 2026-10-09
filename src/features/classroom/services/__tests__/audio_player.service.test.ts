import { afterEach, describe, expect, it, vi } from 'vitest';
import { AudioPlayerService } from '../audio_player.service';

function mockAudioContext() {
  const sources: { buffer: AudioBuffer | null; start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn>; connect: ReturnType<typeof vi.fn>; disconnect: ReturnType<typeof vi.fn>; onended: (() => void) | null }[] = [];
  const context = {
    state: 'running', currentTime: 1, destination: {},
    resume: vi.fn(async () => {}), close: vi.fn(async () => {}),
    decodeAudioData: vi.fn<(data: ArrayBuffer) => Promise<AudioBuffer>>(),
    createGain: () => ({ connect: vi.fn(), disconnect: vi.fn(), gain: { setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn() } }),
    createBufferSource: () => {
      const source = { buffer: null as AudioBuffer | null, start: vi.fn(), stop: vi.fn(), connect: vi.fn(), disconnect: vi.fn(), onended: null as (() => void) | null };
      sources.push(source);
      return source;
    },
  };
  vi.stubGlobal('AudioContext', class { constructor() { return context; } });
  return { context, sources };
}

afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

interface MockUtterance {
  text: string;
  onstart: (() => void) | null;
  onend: (() => void) | null;
}

function mockSpeech() {
  vi.stubGlobal('SpeechSynthesisUtterance', class {
    public lang = '';
    public onstart = null;
    public onend = null;
    public onerror = null;
    constructor(public text: string) {}
  });
  const speech = { speak: vi.fn((utterance: MockUtterance) => utterance.onstart?.()), cancel: vi.fn() };
  vi.stubGlobal('speechSynthesis', speech);
  return speech;
}

describe('tutor audio playback', () => {
  it('waits for both queued decoding and the final audio source before a tutor continuation', async () => {
    const {context, sources} = mockAudioContext();
    let decode!: (buffer: AudioBuffer) => void;
    context.decodeAudioData.mockReturnValueOnce(new Promise(resolve => {decode=resolve;}));
    const player = new AudioPlayerService();
    const chunk = player.playBase64Audio('YQ==');
    const finished = vi.fn();
    const waiting = player.waitForPlaybackToFinish().then(finished);
    await Promise.resolve();
    expect(finished).not.toHaveBeenCalled();
    decode({duration:1} as AudioBuffer);
    await chunk; await Promise.resolve();
    expect(finished).not.toHaveBeenCalled();
    sources[0].onended?.();
    await waiting;
    expect(finished).toHaveBeenCalledOnce();
    player.cleanup();
  });

  it('decodes and schedules chunks in arrival order even when decoding is asynchronous', async () => {
    const { context, sources } = mockAudioContext();
    let releaseFirst: (buffer: AudioBuffer) => void = () => {};
    context.decodeAudioData.mockImplementationOnce(() => new Promise(resolve => { releaseFirst = resolve; }));
    context.decodeAudioData.mockResolvedValueOnce({ duration: 2 } as AudioBuffer);
    const player = new AudioPlayerService();
    const first = player.playBase64Audio('YQ==');
    const second = player.playBase64Audio('Yg==');
    await Promise.resolve();
    expect(context.decodeAudioData).toHaveBeenCalledTimes(1);
    releaseFirst({ duration: 1 } as AudioBuffer);
    await Promise.all([first, second]);
    expect(sources.map(source => source.buffer?.duration)).toEqual([1, 2]);
    expect(sources[1].start.mock.calls[0][0]).toBeGreaterThan(sources[0].start.mock.calls[0][0]);
    player.cleanup();
  });
  it('discards pending audio on mute and plays new chunks after a single unmute', async () => {
    const { context, sources } = mockAudioContext();
    let releaseFirst: (buffer: AudioBuffer) => void = () => {};
    context.decodeAudioData.mockImplementationOnce(() => new Promise(resolve => { releaseFirst = resolve; }));
    context.decodeAudioData.mockResolvedValueOnce({ duration: 1 } as AudioBuffer);
    const player = new AudioPlayerService();
    const old = player.playBase64Audio('YQ==');
    await Promise.resolve();
    player.setMuted(true);
    releaseFirst({ duration: 1 } as AudioBuffer);
    await old;
    expect(sources).toHaveLength(0);
    player.setMuted(false);
    await player.playBase64Audio('Yg==');
    expect(sources).toHaveLength(1);
    player.cleanup();
  });
  it('reports the same mute preference after session teardown and on resubscription', () => {
    const player = new AudioPlayerService();
    player.setMuted(true);
    player.destroy();
    const listener = vi.fn();
    const unsubscribe = player.subscribeMuted(listener);
    expect(listener).toHaveBeenLastCalledWith(true);
    player.setMuted(false);
    expect(listener).toHaveBeenLastCalledWith(false);
    expect(player.getIsMuted()).toBe(false);
    unsubscribe();
  });
  it('queues fallback speech between backend chunks instead of overlapping voices', async () => {
    vi.useFakeTimers();
    const speech = mockSpeech();
    const { context, sources } = mockAudioContext();
    context.decodeAudioData.mockResolvedValue({ duration: 1 } as AudioBuffer);
    const player = new AudioPlayerService();
    await player.playBase64Audio('YQ==');
    const fallback = player.playFallbackSpeech('This is fallback speech.', 'en-US');
    const nextAudio = player.playBase64Audio('Yg==');
    await Promise.resolve();
    expect(speech.speak).not.toHaveBeenCalled();
    sources[0].onended?.();
    await vi.advanceTimersByTimeAsync(150);
    expect(speech.speak).toHaveBeenCalledTimes(1);
    expect(context.decodeAudioData).toHaveBeenCalledTimes(1);
    speech.speak.mock.calls[0][0].onend?.();
    await Promise.all([fallback, nextAudio]);
    expect(context.decodeAudioData).toHaveBeenCalledTimes(2);
    player.cleanup();
  });
  it('mutes and cancels browser fallback even when the browser emits no end event', async () => {
    const speech = mockSpeech();
    const player = new AudioPlayerService();
    player.setMuted(true);
    await player.playFallbackSpeech('Muted speech.');
    expect(speech.speak).not.toHaveBeenCalled();
    player.setMuted(false);
    const fallback = player.playFallbackSpeech('Speaking now.');
    await Promise.resolve();
    await Promise.resolve();
    expect(speech.speak).toHaveBeenCalledTimes(1);
    player.setMuted(true);
    await fallback;
    expect(speech.cancel).toHaveBeenCalled();
    expect(player.getIsPlaying()).toBe(false);
  });
});

it('holds suspended audio until a recovery gesture resumes the context', async () => {
  const { context } = mockAudioContext();
  context.state = 'suspended';
  context.resume.mockImplementation(async () => {});
  context.decodeAudioData.mockResolvedValue({ duration: 1 } as AudioBuffer);
  vi.stubGlobal('Audio', class { play() { return Promise.resolve(); } });
  const player = new AudioPlayerService();
  await player.playBase64Audio('YQ==');
  expect(context.decodeAudioData).not.toHaveBeenCalled();
  let releaseResume!: () => void;
  context.resume.mockImplementation(() => new Promise(resolve => { releaseResume = () => { context.state = 'running'; resolve(); }; }));
  window.dispatchEvent(new Event('pointerdown'));
  expect(context.decodeAudioData).not.toHaveBeenCalled();
  releaseResume();
  await vi.waitFor(() => expect(context.decodeAudioData).toHaveBeenCalledOnce());
  player.destroy();
  const resumes = context.resume.mock.calls.length;
  window.dispatchEvent(new Event('pointerdown'));
  expect(context.resume.mock.calls.length).toBe(resumes);
});
