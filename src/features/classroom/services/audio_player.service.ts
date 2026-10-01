interface WindowWithWebkitAudio {
  AudioContext?: typeof AudioContext;
  webkitAudioContext?: typeof AudioContext;
}

export class AudioPlayerService {
  private audioContext: AudioContext | null = null;
  private isMuted: boolean = false;
  private playingListeners: Set<(isPlaying: boolean) => void> = new Set();
  private isPlaying: boolean = false;
  private playingTimeout: NodeJS.Timeout | null = null;
  
  // High-precision timeline scheduling
  private nextStartTime: number = 0;
  private activeSources: Set<AudioBufferSourceNode> = new Set();

  // Pending queue for audio arriving while AudioContext is suspended (iOS autoplay policy)
  private pendingBase64Chunks: string[] = [];
  private unlockListenersAttached: boolean = false;
  private playEpoch: number = 0;

  public subscribePlaying(listener: (isPlaying: boolean) => void): () => void {
    this.playingListeners.add(listener);
    listener(this.isPlaying);
    return () => this.playingListeners.delete(listener);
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

  private attachUnlockListeners(): void {
    if (typeof window === 'undefined' || this.unlockListenersAttached) return;
    this.unlockListenersAttached = true;

    const unlockAudio = () => {
      const ctx = this.getAudioContext();
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }

      // iOS WebKit: Play a 1-sample silent buffer to explicitly switch hardware audio routing to active
      try {
        const silentBuffer = ctx.createBuffer(1, 1, 22050);
        const source = ctx.createBufferSource();
        source.buffer = silentBuffer;
        source.connect(ctx.destination);
        source.start(0);
      } catch {}

      // iOS WebKit: Prime SpeechSynthesis during user gesture for local TTS fallback
      if ('speechSynthesis' in window) {
        try {
          const primeUtterance = new SpeechSynthesisUtterance('');
          window.speechSynthesis.speak(primeUtterance);
        } catch {}
      }

      // Flush any queued audio that arrived before this user gesture
      if (this.pendingBase64Chunks.length > 0) {
        const queued = [...this.pendingBase64Chunks];
        this.pendingBase64Chunks = [];
        queued.forEach((chunk) => void this.playBase64Audio(chunk));
      }

      if (ctx.state === 'running' && this.pendingBase64Chunks.length === 0) {
        window.removeEventListener('pointerdown', unlockAudio);
        window.removeEventListener('keydown', unlockAudio);
        window.removeEventListener('click', unlockAudio);
        window.removeEventListener('touchstart', unlockAudio);
        this.unlockListenersAttached = false;
      }
    };

    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });
    window.addEventListener('click', unlockAudio, { passive: true });
    window.addEventListener('touchstart', unlockAudio, { passive: true });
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

  public async playBase64Audio(base64Data: string): Promise<void> {
    if (this.isMuted || !base64Data) return;
    const epoch = this.playEpoch;
    
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      if (ctx.state === 'suspended') {
        try {
          await ctx.resume();
        } catch (e) {
          console.warn('[AudioPlayerService] AudioContext resume blocked:', e);
        }
      }

      if (this.playEpoch !== epoch) return;

      // If on iOS and context is still suspended (waiting for user tap):
      // Queue the audio and ensure unlock listeners are armed so it plays immediately on tap
      if (ctx.state === 'suspended') {
        console.warn('[AudioPlayerService] AudioContext suspended (iOS requires user gesture). Queuing audio.');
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
    source.connect(ctx.destination);

    this.activeSources.add(source);

    if (this.playingTimeout) {
      clearTimeout(this.playingTimeout);
      this.playingTimeout = null;
    }
    this.notifyPlaying(true);

    source.onended = () => {
      this.activeSources.delete(source);
      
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
    this.pendingBase64Chunks = [];

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {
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
      } catch (e) {
        // Ignore stop errors
      }
    }
    this.activeSources.clear();
    this.nextStartTime = 0;
    this.notifyPlaying(false);
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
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
    this.attachUnlockListeners();
  }
}

export const audioPlayerService = new AudioPlayerService();
