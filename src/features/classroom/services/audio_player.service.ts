import { TextFormattingService } from '@/core/services/text_formatting.service';

export class AudioPlayerService {
  private audioContext: AudioContext | null = null;
  private nextStartTime: number = 0;
  private activeSources: Set<AudioBufferSourceNode> = new Set();
  private isMuted: boolean = false;
  private sampleRate: number = 24000; // Gemini Live API outputs 24kHz audio for real-time streams
  private playingListeners: Set<(isPlaying: boolean) => void> = new Set();
  private isPlaying: boolean = false;
  private currentUtterance: SpeechSynthesisUtterance | null = null;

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

  private cachedVoices: SpeechSynthesisVoice[] = [];

  constructor() {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      this.loadVoices();
      window.speechSynthesis.onvoiceschanged = () => this.loadVoices();
    }
  }

  private loadVoices(): void {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      this.cachedVoices = window.speechSynthesis.getVoices();
    }
  }

  private selectBestVoice(languageCode: string): SpeechSynthesisVoice | null {
    if (typeof window === 'undefined' || !window.speechSynthesis) return null;
    const voices = this.cachedVoices.length > 0 ? this.cachedVoices : window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;

    const langPrefix = languageCode.split('-')[0].toLowerCase(); // e.g. 'en', 'es', 'fr', 'ar'

    // Filter matching language
    const matchingVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));
    if (matchingVoices.length === 0) return null;

    // 1. Prefer Google / Natural / Premium / Enhanced voices
    const premium = matchingVoices.find((v) =>
      /google|natural|premium|enhanced|samantha|alex|microsoft/i.test(v.name)
    );
    if (premium) return premium;

    // 2. Prefer network-delivered voices
    const networkVoice = matchingVoices.find((v) => !v.localService);
    if (networkVoice) return networkVoice;

    // 3. Fallback to first matching voice
    return matchingVoices[0];
  }

  public speak(text: string, languageCode: string = 'en-US'): void {
    if (this.isMuted) return;
    this.stopAndClear();

    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    // Format LaTeX math and clean text for speech synthesis
    const cleanText = TextFormattingService.formatForSpeech(text);
    if (!cleanText) return;

    this.currentUtterance = new SpeechSynthesisUtterance(cleanText);
    this.currentUtterance.lang = languageCode;
    this.currentUtterance.rate = 0.95; // Smooth natural speaking pace
    this.currentUtterance.pitch = 1.0; // Natural warm pitch

    const bestVoice = this.selectBestVoice(languageCode);
    if (bestVoice) {
      this.currentUtterance.voice = bestVoice;
    }

    this.currentUtterance.onstart = () => {
      this.notifyPlaying(true);
    };

    this.currentUtterance.onend = () => {
      this.notifyPlaying(false);
      this.currentUtterance = null;
    };

    this.currentUtterance.onerror = () => {
      this.notifyPlaying(false);
      this.currentUtterance = null;
    };

    window.speechSynthesis.speak(this.currentUtterance);
  }

  public stopAndClear(): void {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    this.notifyPlaying(false);
    this.currentUtterance = null;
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
}

export const audioPlayerService = new AudioPlayerService();
