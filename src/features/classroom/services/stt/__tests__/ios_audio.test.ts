import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DeepgramSTTService } from '../deepgram_stt.service';
import { SpeechLanguage } from '../../../interfaces/stt.interface';
import { resumeAudioContext } from '../../../utils/resume-audio-context';

let service: DeepgramSTTService;
beforeEach(() => { service = new DeepgramSTTService(); });
afterEach(async () => { await service.stopTurn(false); vi.unstubAllGlobals(); vi.useRealTimers(); });

function mockMicrophone() {
  const track = new EventTarget() as MediaStreamTrack;
  track.stop = vi.fn();
  const stream = { getTracks: () => [track], getAudioTracks: () => [track] } as unknown as MediaStream;
  const analyser = { fftSize: 0, smoothingTimeConstant: 0, frequencyBinCount: 128, getByteTimeDomainData: vi.fn() };
  const context = { state: 'suspended', resume: vi.fn(async () => { context.state = 'running'; }), close: vi.fn(async () => {}), createMediaStreamSource: vi.fn(() => ({ connect: vi.fn() })), createAnalyser: vi.fn(() => analyser) };
  const construct = vi.fn();
  vi.stubGlobal('AudioContext', class { constructor() { construct(); return context; } });
  const getUserMedia = vi.fn(async () => stream);
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia } });
  return { context, getUserMedia, construct, track };
}

describe('iOS microphone activation and recovery', () => {
  it('resumes the VAD context before requesting permission and reuses it afterwards', async () => {
    const { context, getUserMedia, construct } = mockMicrophone();
    expect(await service.startTurn({ language: SpeechLanguage.ENGLISH })).toBe(true);
    expect(context.resume.mock.invocationCallOrder[0]).toBeLessThan(getUserMedia.mock.invocationCallOrder[0]);
    expect(construct).toHaveBeenCalledOnce();
    expect(context.createAnalyser).toHaveBeenCalledOnce();
  });
  it('does not report recording active when Safari refuses audio activation', async () => {
    const { context, track } = mockMicrophone();
    context.resume.mockImplementation(async () => {});
    const onError = vi.fn();
    expect(await service.startTurn({ language: SpeechLanguage.ENGLISH, onError })).toBe(false);
    expect(service.getIsRecording()).toBe(false);
    expect(track.stop).toHaveBeenCalled();
    expect(onError).toHaveBeenCalledWith(expect.stringContaining('Tap the microphone'));
  });
  it('recovers interruptions on the next gesture and handles a disconnected microphone', async () => {
    const { context, track } = mockMicrophone();
    const onError = vi.fn();
    await service.startTurn({ language: SpeechLanguage.ENGLISH, onError });
    context.state = 'interrupted';
    window.dispatchEvent(new Event('pointerdown'));
    await Promise.resolve(); await Promise.resolve();
    expect(context.state).toBe('running');
    track.dispatchEvent(new Event('ended'));
    expect(onError).toHaveBeenCalledWith(expect.stringContaining('disconnected'));
    expect(service.getIsRecording()).toBe(false);
    const resumes = context.resume.mock.calls.length;
    window.dispatchEvent(new Event('pointerdown'));
    expect(context.resume.mock.calls.length).toBe(resumes);
  });
  it('bounds a resume promise that never settles', async () => {
    vi.useFakeTimers();
    const context = { state: 'suspended', resume: () => new Promise<void>(() => {}) } as unknown as AudioContext;
    const activation = resumeAudioContext(context);
    await vi.advanceTimersByTimeAsync(3000);
    expect(await activation).toBe(false);
  });
});

it('resumes an interrupted microphone context when AI loading finishes', async () => {
  const { context } = mockMicrophone();
  await service.startTurn({ language: SpeechLanguage.ENGLISH });
  service.setAiThinking(true);
  context.state = 'interrupted';
  const previousResumes = context.resume.mock.calls.length;
  service.setAiThinking(false);
  await Promise.resolve(); await Promise.resolve();
  expect(context.resume.mock.calls.length).toBeGreaterThan(previousResumes);
  expect(context.state).toBe('running');
  expect(service.getIsRecording()).toBe(true);
});
