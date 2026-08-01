export class AudioPlayerService {
  private audioContext: AudioContext | null = null;
  private isMuted: boolean = false;
  private playingListeners: Set<(isPlaying: boolean) => void> = new Set();
  private isPlaying: boolean = false;
  private playingTimeout: NodeJS.Timeout | null = null;
  
  // Sequential streaming state
  private audioQueue: AudioBuffer[] = [];
  private isProcessingQueue: boolean = false;
  private currentSource: AudioBufferSourceNode | null = null;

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
    // We will initialize AudioContext on first user interaction to comply with browser autoplay policies
  }

  private getAudioContext(): AudioContext {
    if (!this.audioContext || this.audioContext.state === 'closed') {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return this.audioContext;
  }

  public async playBase64Audio(base64Data: string): Promise<void> {
    if (this.isMuted) return;
    
    const ctx = this.getAudioContext();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    const binaryString = window.atob(base64Data);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    const audioBuffer = await ctx.decodeAudioData(bytes.buffer);
    this.audioQueue.push(audioBuffer);
    
    this.processQueue();
  }

  private async processQueue(): Promise<void> {
    if (this.isProcessingQueue || this.audioQueue.length === 0) return;
    
    if (this.playingTimeout) {
      clearTimeout(this.playingTimeout);
      this.playingTimeout = null;
    }

    this.isProcessingQueue = true;
    this.notifyPlaying(true);
    
    while (this.audioQueue.length > 0) {
      const buffer = this.audioQueue.shift();
      if (!buffer) continue;
      
      await new Promise<void>((resolve) => {
        const ctx = this.getAudioContext();
        this.currentSource = ctx.createBufferSource();
        this.currentSource.buffer = buffer;
        this.currentSource.connect(ctx.destination);
        
        this.currentSource.onended = () => {
          this.currentSource = null;
          resolve();
        };
        
        this.currentSource.start(0);
      });
    }
    
    this.isProcessingQueue = false;
    if (this.audioQueue.length === 0) {
      this.playingTimeout = setTimeout(() => {
        this.playingTimeout = null;
        if (this.audioQueue.length === 0 && !this.isProcessingQueue) {
          this.notifyPlaying(false);
        }
      }, 250);
    }
  }

  public stopAndClear(): void {
    if (this.playingTimeout) {
      clearTimeout(this.playingTimeout);
      this.playingTimeout = null;
    }
    this.audioQueue = [];
    if (this.currentSource) {
      try {
        this.currentSource.stop();
        this.currentSource.disconnect();
      } catch (e) {
        // Ignore stop errors if already stopped
      }
      this.currentSource = null;
    }
    
    this.isProcessingQueue = false;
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
    if (this.audioContext && this.audioContext.state !== 'closed') {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}

export const audioPlayerService = new AudioPlayerService();
