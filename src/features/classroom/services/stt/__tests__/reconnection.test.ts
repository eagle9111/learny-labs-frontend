import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DeepgramSTTService } from '../deepgram_stt.service';
import { SpeechLanguage } from '../../../interfaces/stt.interface';

vi.mock('@/core/apis/api_helpers', () => ({ formatApiUrl: (path: string) => `http://localhost/api/v1${path}` }));

class Socket {
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSED = 3;
  static sockets: Socket[] = [];
  readyState = Socket.CONNECTING;
  onopen: (() => void) | null = null;
  onclose: (() => void) | null = null;
  onerror: (() => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  send = vi.fn();
  constructor() { Socket.sockets.push(this); }
  open() { this.readyState = Socket.OPEN; this.onopen?.(); }
  close() { this.readyState = Socket.CLOSED; this.onclose?.(); }
  transcript(text: string) {
    this.onmessage?.({ data: JSON.stringify({ type: 'Results', is_final: true,
      channel: { alternatives: [{ transcript: text }] } }) });
  }
}

class Recorder {
  static isTypeSupported = () => true;
  static recorders: Recorder[] = [];
  state = 'inactive';
  ondataavailable: ((event: { data: { size: number; arrayBuffer: () => Promise<ArrayBuffer> } }) => Promise<void>) | null = null;
  constructor() { Recorder.recorders.push(this); }
  start() { this.state = 'recording'; }
  stop() { this.state = 'inactive'; }
}

let service: DeepgramSTTService;
let energy: number;
beforeEach(() => {
  vi.useFakeTimers();
  Socket.sockets = [];
  Recorder.recorders = [];
  energy = 128;
  const track = new EventTarget();
  const stream = { getTracks: () => [track], getAudioTracks: () => [track] };
  Object.assign(track, { stop: vi.fn() });
  const analyser = { frequencyBinCount: 128, disconnect: vi.fn(),
    getByteTimeDomainData: (buffer: Uint8Array) => buffer.fill(energy) };
  const context = { state: 'running', resume: vi.fn(), suspend: vi.fn(),
    createMediaStreamSource: () => ({ connect: vi.fn() }), createAnalyser: () => analyser };
  vi.stubGlobal('AudioContext', class { constructor() { return context; } });
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia: vi.fn(async () => stream) } });
  vi.stubGlobal('WebSocket', Socket);
  vi.stubGlobal('MediaRecorder', Recorder);
  service = new DeepgramSTTService();
});
afterEach(async () => { await service.stopTurn(false); vi.unstubAllGlobals(); vi.useRealTimers(); });

async function speak() { energy = 140; await vi.advanceTimersByTimeAsync(50); energy = 128; }
async function opened(socket: Socket) { socket.open(); await Promise.resolve(); }

describe('speech turn reconnection', () => {
  it('records another question after the AI thinks and speaks without refreshing', async () => {
    const onFinal = vi.fn();
    await service.startTurn({ language: SpeechLanguage.ENGLISH, onFinal });
    await speak();
    await opened(Socket.sockets[0]);
    Socket.sockets[0].transcript('First question');
    service.commitTurn();
    expect(onFinal).toHaveBeenCalledWith('First question');
    service.setAiThinking(true);
    service.setAiSpeaking(true);
    service.setAiThinking(false);
    service.setAiSpeaking(false);
    expect(service.getIsRecording()).toBe(true);
    await speak();
    expect(Socket.sockets).toHaveLength(2);
    await opened(Socket.sockets[1]);
    Socket.sockets[1].transcript('Next question');
    service.commitTurn();
    expect(onFinal).toHaveBeenCalledWith('Next question');
    expect(onFinal).toHaveBeenCalledTimes(2);
  });

  it('recovers when the server closes before the handshake completes', async () => {
    await service.startTurn({ language: SpeechLanguage.ENGLISH, onError: vi.fn() });
    await speak();
    Socket.sockets[0].close();
    await vi.advanceTimersByTimeAsync(2100);
    await speak();
    expect(Socket.sockets).toHaveLength(2);
    await opened(Socket.sockets[1]);
    expect(service.getIsStreaming()).toBe(true);
  });

  it('cancels a pending handshake during AI playback without blocking the next turn', async () => {
    await service.startTurn({ language: SpeechLanguage.ENGLISH });
    await speak();
    const oldSocket = Socket.sockets[0];
    service.setAiSpeaking(true);
    service.setAiSpeaking(false);
    await speak();
    const nextSocket = Socket.sockets[1];
    await opened(nextSocket);
    expect(oldSocket.readyState).toBe(Socket.CLOSED);
    expect(service.getIsStreaming()).toBe(true);
    expect(Recorder.recorders[1].state).toBe('recording');
  });

  it('releases streaming state after an unexpected established socket closure', async () => {
    await service.startTurn({ language: SpeechLanguage.ENGLISH });
    await speak();
    await opened(Socket.sockets[0]);
    Socket.sockets[0].close();
    expect(service.getIsStreaming()).toBe(false);
    expect(service.getIsRecording()).toBe(true);
    expect(Recorder.recorders[0].state).toBe('inactive');
    await vi.advanceTimersByTimeAsync(2100);
    await speak();
    await opened(Socket.sockets[1]);
    expect(service.getIsStreaming()).toBe(true);
  });

  it('does not send a stopped recorder\'s delayed audio into the next socket', async () => {
    await service.startTurn({ language: SpeechLanguage.ENGLISH });
    await speak();
    await opened(Socket.sockets[0]);
    let resolveAudio: (buffer: ArrayBuffer) => void = () => {};
    const audio = new Promise<ArrayBuffer>(resolve => { resolveAudio = resolve; });
    const sending = Recorder.recorders[0].ondataavailable?.({ data: { size: 10, arrayBuffer: () => audio } });
    service.setAiSpeaking(true);
    service.setAiSpeaking(false);
    await speak();
    await opened(Socket.sockets[1]);
    resolveAudio(new ArrayBuffer(10));
    await sending;
    expect(Socket.sockets[1].send).not.toHaveBeenCalled();
  });
});

it('starts the next speech turn after loading interrupts a connection handshake', async () => {
  await service.startTurn({ language: SpeechLanguage.ENGLISH });
  await speak();
  service.setAiThinking(true);
  expect(Socket.sockets[0].readyState).toBe(Socket.CLOSED);
  service.setAiThinking(false);
  await speak();
  await opened(Socket.sockets[1]);
  expect(service.getIsRecording()).toBe(true);
  expect(service.getIsStreaming()).toBe(true);
  expect(Recorder.recorders[1].state).toBe('recording');
});
