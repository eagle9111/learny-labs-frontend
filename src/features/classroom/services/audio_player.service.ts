export class AudioPlayerService {
  private audioContext: AudioContext | null = null;
  private isMuted: boolean = false;
  private playingListeners: Set<(isPlaying: boolean) => void> = new Set();
  private isPlaying: boolean = false;
  private playingTimeout: NodeJS.Timeout | null = null;
  
  // High-precision timeline scheduling
  private nextStartTime: number = 0;
  private activeSources: Set<AudioBufferSourceNode> = new Set();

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
    if (typeof window !== 'undefined') {
      const unlockAudio = () => {
        const ctx = this.getAudioContext();
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        if (ctx.state === 'running') {
          window.removeEventListener('pointerdown', unlockAudio);
          window.removeEventListener('keydown', unlockAudio);
          window.removeEventListener('click', unlockAudio);
          window.removeEventListener('touchstart', unlockAudio);
        }
      };
      window.addEventListener('pointerdown', unlockAudio, { passive: true });
      window.addEventListener('keydown', unlockAudio, { passive: true });
      window.addEventListener('click', unlockAudio, { passive: true });
      window.addEventListener('touchstart', unlockAudio, { passive: true });
    }
  }

  private getAudioContext(): AudioContext {
    if (!this.audioContext || this.audioContext.state === 'closed') {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return this.audioContext;
  }

  public async playBase64Audio(base64Data: string): Promise<void> {
    if (this.isMuted || !base64Data) return;
    
    try {
      const ctx = this.getAudioContext();
      if (ctx.state === 'suspended') {
        try {
          await ctx.resume();
        } catch (e) {
          console.warn('[AudioPlayerService] AudioContext resume blocked:', e);
        }
      }

      console.log('[AudioPlayerService] 🔊 Playing backend audio stream (Piper/Neural TTS)');

      // If the browser permanently blocked autoplay due to missing user gesture,
      // abort playback so we don't permanently freeze the AI/STT state machine.
      if (ctx.state === 'suspended') {
        console.warn('[AudioPlayerService] Aborting audio playback because AudioContext is suspended (requires user click).');
        return;
      }

      const binaryString = window.atob(base64Data);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      const bufferCopy = bytes.buffer.slice(0);
      const audioBuffer = await ctx.decodeAudioData(bufferCopy);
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
    if (this.audioContext && this.audioContext.state !== 'closed') {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}

export const audioPlayerService = new AudioPlayerService();
