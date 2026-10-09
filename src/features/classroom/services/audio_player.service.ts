import { resumeAudioContext } from '../utils/resume-audio-context';

interface WindowWithWebkitAudio {
  AudioContext?: typeof AudioContext;
  webkitAudioContext?: typeof AudioContext;
}

export class AudioPlayerService {
  private audioContext: AudioContext | null = null;
  private isMuted: boolean = false;
  private playingListeners: Set<(isPlaying: boolean) => void> = new Set();
  private muteListeners: Set<(isMuted: boolean) => void> = new Set();
  private isPlaying: boolean = false;
  private playingTimeout: NodeJS.Timeout | null = null;
  
  // High-precision timeline scheduling
  private nextStartTime: number = 0;
  private activeSources: Set<AudioBufferSourceNode> = new Set();

  // Pending queue for audio arriving while AudioContext is suspended (iOS autoplay policy)
  private pendingBase64Chunks: string[] = [];
  private unlockListenersAttached: boolean = false;
  private playEpoch: number = 0;
  private decodeQueue: Promise<void> = Promise.resolve();
  private cancelFallback: (() => void) | null = null;

  public subscribePlaying(listener: (isPlaying: boolean) => void): () => void {
    this.playingListeners.add(listener);
    listener(this.isPlaying);
    return () => this.playingListeners.delete(listener);
  }

  public subscribeMuted(listener: (isMuted: boolean) => void): () => void {
    this.muteListeners.add(listener);
    listener(this.isMuted);
    return () => this.muteListeners.delete(listener);
  }

  private notifyPlaying(playing: boolean): void {
    if (this.isPlaying !== playing) {
      this.isPlaying = playing;
      this.playingListeners.forEach((fn) => fn(playing));
    }
  }

  constructor() {
    this.attachUnlockListeners();
  }

  private primedContext: AudioContext | null = null;

  private readonly unlockAudio = () => {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    // Invoke resume synchronously within the gesture; only flush after it runs.
    const resumed = resumeAudioContext(ctx);
    if (this.primedContext !== ctx) {
      this.primedContext = ctx;
      try {
        const silentAudio = new Audio('data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA');
        void silentAudio.play().catch(() => {});
        const source = ctx.createBufferSource();
        source.buffer = ctx.createBuffer(1, 1, 22050);
        source.connect(ctx.destination);
        source.onended = () => source.disconnect();
        source.start(0);
      } catch { /* Audio routing priming is optional. */ }
      if ('speechSynthesis' in window) {
        try { window.speechSynthesis.speak(new SpeechSynthesisUtterance('')); } catch {}
      }
    }
    const epoch = this.playEpoch;
    void resumed.then(running => {
      if (running && epoch === this.playEpoch) this.flushPendingAudio();
    });
  };

  private flushPendingAudio(): void {
    const queued = this.pendingBase64Chunks.splice(0);
    queued.forEach(chunk => { void this.playBase64Audio(chunk); });
  }

  private readonly recoverVisibleAudio = () => {
    if (document.visibilityState !== 'visible' || !this.audioContext) return;
    const ctx = this.audioContext;
    const epoch = this.playEpoch;
    void resumeAudioContext(ctx).then(running => {
      if (running && ctx === this.audioContext && epoch === this.playEpoch) this.flushPendingAudio();
    });
  };

  private attachUnlockListeners(): void {
    if (typeof window === 'undefined' || this.unlockListenersAttached) return;
    this.unlockListenersAttached = true;
    // Keep recovery gestures armed throughout the session: iOS can interrupt
    // an already-unlocked context after a call, screen lock, or mic activation.
    window.addEventListener('pointerdown', this.unlockAudio, { passive: true });
    window.addEventListener('keydown', this.unlockAudio);
    window.addEventListener('click', this.unlockAudio, { passive: true });
    window.addEventListener('touchend', this.unlockAudio, { passive: true });
    document.addEventListener('visibilitychange', this.recoverVisibleAudio);
  }

  private detachUnlockListeners(): void {
    if (typeof window === 'undefined') return;
    window.removeEventListener('pointerdown', this.unlockAudio);
    window.removeEventListener('keydown', this.unlockAudio);
    window.removeEventListener('click', this.unlockAudio);
    window.removeEventListener('touchend', this.unlockAudio);
    document.removeEventListener('visibilitychange', this.recoverVisibleAudio);
    this.unlockListenersAttached = false;
  }

  private getAudioContext(): AudioContext {
    if (!this.audioContext || this.audioContext.state === 'closed') {
      const win = typeof window !== 'undefined' ? (window as unknown as WindowWithWebkitAudio) : null;
      const AudioCtx = win ? (win.AudioContext || win.webkitAudioContext) : null;
      if (AudioCtx) {
        this.audioContext = new AudioCtx();
      }
    }
    return this.audioContext as AudioContext;
  }

  public playBase64Audio(base64Data: string): Promise<void> {
    if (this.isMuted || !base64Data) return Promise.resolve();
    this.attachUnlockListeners();
    const epoch = this.playEpoch;
    const queued = this.decodeQueue.then(() => this.decodeAndSchedule(base64Data, epoch));
    this.decodeQueue = queued.catch(() => {});
    return queued;
  }

  public playFallbackSpeech(text: string, language?: string): Promise<void> {
    if (this.isMuted || !text || typeof window === 'undefined' || !('speechSynthesis' in window)) return Promise.resolve();
    this.attachUnlockListeners();
    const epoch = this.playEpoch;
    const queued = this.decodeQueue.then(async () => {
      if (this.isMuted || this.playEpoch !== epoch) return;
      await this.waitForEncodedPlayback();
      if (this.isMuted || this.playEpoch !== epoch) return;
      await new Promise<void>((resolve) => {
        const utterance = new SpeechSynthesisUtterance(text);
        if (language) utterance.lang = language;
        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          if (timeout) clearTimeout(timeout);
          if (this.cancelFallback === finish) this.cancelFallback = null;
          if (this.playEpoch === epoch) this.notifyPlaying(false);
          resolve();
        };
        this.cancelFallback = finish;
        utterance.onstart = () => { if (this.playEpoch === epoch && !this.isMuted) this.notifyPlaying(true); };
        utterance.onend = finish;
        utterance.onerror = finish;
        const timeout = setTimeout(() => {
          if (this.playEpoch === epoch) window.speechSynthesis.cancel();
          finish();
        }, Math.min(120000, Math.max(15000, text.length * 150)));
        try { window.speechSynthesis.speak(utterance); } catch { finish(); }
      });
    });
    this.decodeQueue = queued.catch(() => {});
    return queued;
  }

  public async waitForPlaybackToFinish(): Promise<void> {
    // Decoding may still be queued when the SSE turn ends.
    await this.decodeQueue;
    await this.waitForEncodedPlayback();
  }

  private waitForEncodedPlayback(): Promise<void> {
    if (!this.isPlaying) return Promise.resolve();
    return new Promise((resolve) => {
      const unsubscribe = this.subscribePlaying((playing) => {
        if (!playing) { unsubscribe(); resolve(); }
      });
    });
  }

  private async decodeAndSchedule(base64Data: string, epoch: number): Promise<void> {
    if (this.isMuted || this.playEpoch !== epoch) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      if (ctx.state !== 'running') await resumeAudioContext(ctx);

      if (this.playEpoch !== epoch) return;

      // If on iOS and context is still suspended (waiting for user tap):
      // Queue the audio and ensure unlock listeners are armed so it plays immediately on tap
      if (ctx.state === 'suspended' || (ctx.state as string) === 'interrupted') {
        console.warn('[AudioPlayerService] AudioContext suspended/interrupted (iOS requires user gesture). Queuing audio.');
        this.pendingBase64Chunks.push(base64Data);
        this.attachUnlockListeners();
        return;
      }

      console.log('[AudioPlayerService] 🔊 Playing backend audio stream (Piper/Neural TTS)');

      const binaryString = window.atob(base64Data);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      const bufferCopy = bytes.buffer.slice(0);
      const audioBuffer = await ctx.decodeAudioData(bufferCopy);
      if (this.playEpoch !== epoch) {
        console.log('[AudioPlayerService] Discarded decoded audio chunk from interrupted epoch.');
        return;
      }
      this.scheduleAudioBuffer(audioBuffer);
    } catch (err) {
      console.warn('[AudioPlayerService] Failed to play base64 audio chunk:', err);
    }
  }

  private scheduleAudioBuffer(buffer: AudioBuffer): void {
    const ctx = this.getAudioContext();
    const now = ctx.currentTime;

    // Reset nextStartTime if it lags behind current time or is uninitialized
    if (this.nextStartTime < now) {
      this.nextStartTime = now + 0.05; // 50ms safety offset for seamless startup
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    // Short fades prevent clicks at sentence boundaries in independently encoded chunks.
    const gain = ctx.createGain();
    const fade = Math.min(0.005, buffer.duration / 2);
    gain.gain.setValueAtTime(0, this.nextStartTime);
    gain.gain.linearRampToValueAtTime(1, this.nextStartTime + fade);
    gain.gain.setValueAtTime(1, this.nextStartTime + buffer.duration - fade);
    gain.gain.linearRampToValueAtTime(0, this.nextStartTime + buffer.duration);
    source.connect(gain);
    gain.connect(ctx.destination);

    this.activeSources.add(source);

    if (this.playingTimeout) {
      clearTimeout(this.playingTimeout);
      this.playingTimeout = null;
    }
    this.notifyPlaying(true);

    source.onended = () => {
      this.activeSources.delete(source);
      source.disconnect();
      gain.disconnect();
      
      // If all active scheduled sources have finished playing
      if (this.activeSources.size === 0) {
        if (this.playingTimeout) {
          clearTimeout(this.playingTimeout);
        }
        this.playingTimeout = setTimeout(() => {
          this.playingTimeout = null;
          if (this.activeSources.size === 0) {
            this.nextStartTime = 0;
            this.notifyPlaying(false);
          }
        }, 150); // 150ms buffer prevents stutter between streaming chunks
      }
    };

    source.start(this.nextStartTime);
    // Add 200ms natural breathing cadence between sentences so words don't rush together
    this.nextStartTime += buffer.duration + 0.20;
  }

  public stopAndClear(): void {
    this.playEpoch++;
    this.decodeQueue = Promise.resolve();
    this.pendingBase64Chunks = [];
    this.cancelFallback?.();

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore speech synthesis cancel errors
      }
    }

    if (this.playingTimeout) {
      clearTimeout(this.playingTimeout);
      this.playingTimeout = null;
    }

    for (const source of this.activeSources) {
      try {
        source.stop();
        source.disconnect();
      } catch {
        // Ignore stop errors
      }
    }
    this.activeSources.clear();
    this.nextStartTime = 0;
    this.notifyPlaying(false);
  }

  public setMuted(muted: boolean): void {
    if (this.isMuted === muted) return;
    this.isMuted = muted;
    this.muteListeners.forEach((listener) => listener(muted));
    if (muted) {
      this.stopAndClear();
    }
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public cleanup(): void {
    this.stopAndClear();
  }

  /**
   * Fully destroys the AudioContext. Only call this on complete session teardown
   * (e.g., unmounting the classroom). Do NOT call during pause/resume transitions.
   */
  public destroy(): void {
    this.stopAndClear();
    this.pendingBase64Chunks = [];
    if (this.audioContext && this.audioContext.state !== 'closed') {
      this.audioContext.close().catch(() => {});
      this.audioContext = null;
    }
    this.primedContext = null;
    this.detachUnlockListeners();
  }
}

export const audioPlayerService = new AudioPlayerService();
