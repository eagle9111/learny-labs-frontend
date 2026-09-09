import { audioPlayerService } from './audio_player.service';
import { whisperSTTService, WhisperModelStatus } from './stt/whisper_stt.service';
import { TextFormattingService } from '@/core/services/text_formatting.service';

export type AudioDataCallback = (pcmData: ArrayBuffer) => void;
export type SpeechStateCallback = (isSpeaking: boolean) => void;
export type InterimTranscriptCallback = (text: string) => void;

export interface SecureContextStatus {
  isSecure: boolean;
  isLocalhost: boolean;
  protocol: string;
  origin: string;
  hasMediaDevices: boolean;
  hasGetUserMedia: boolean;
  errorHelp?: string;
}

interface LegacyNavigator {
  getUserMedia?: (
    constraints: MediaStreamConstraints,
    successCallback: (stream: MediaStream) => void,
    errorCallback: (error: unknown) => void
  ) => void;
  webkitGetUserMedia?: (
    constraints: MediaStreamConstraints,
    successCallback: (stream: MediaStream) => void,
    errorCallback: (error: unknown) => void
  ) => void;
  mozGetUserMedia?: (
    constraints: MediaStreamConstraints,
    successCallback: (stream: MediaStream) => void,
    errorCallback: (error: unknown) => void
  ) => void;
  msGetUserMedia?: (
    constraints: MediaStreamConstraints,
    successCallback: (stream: MediaStream) => void,
    errorCallback: (error: unknown) => void
  ) => void;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}

interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [index: number]: {
        transcript: string;
        confidence: number;
      };
    };
  };
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

// Natural human silence timeout (ms) after speech ends to finalize user turn without premature cutoff
const TURN_SILENCE_MS = 1000;
// Minimum character length to accept a final turn
const MIN_TURN_LENGTH = 2;
// VAD amplitude threshold for detecting speech (bumped to 0.02 to avoid mobile background noise lock)
const VAD_THRESHOLD = 0.02;
// Number of silent chunks before declaring silence (~1000ms hangover)
const VAD_HANGOVER_CHUNKS = 12;

export class AudioRecorderService {
  private mediaStream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private audioWorkletNode: AudioWorkletNode | null = null;
  private scriptProcessorNode: ScriptProcessorNode | null = null;
  private mediaStreamSource: MediaStreamAudioSourceNode | null = null;
  private speechRecognition: SpeechRecognitionInstance | null = null;
  private isRecording: boolean = false;
  private isStarting: boolean = false;
  private isMuted: boolean = false;
  private isSystemPaused: boolean = false;
  private onAudioData: AudioDataCallback | null = null;
  private onInterimTranscript: InterimTranscriptCallback | null = null;
  private onTurnComplete: ((finalText: string) => void) | null = null;
  private speechListeners: Set<SpeechStateCallback> = new Set();
  private currentlySpeaking: boolean = false;
  private recordedChunks: ArrayBuffer[] = [];
  private lastLanguageCode: string = 'en-US';
  private whisperTurnFloat32Chunks: Float32Array[] = [];

  // VAD counters
  private silenceChunksCount: number = 0;
  private speechChunksCount: number = 0;

  // Deduplication guard to prevent duplicate speech sends
  private lastSentText: string = '';
  private lastSentTime: number = 0;
  private isTurnFinalizing: boolean = false;

  // STT Lifecycle & State Machine
  private isRecognitionStarting: boolean = false;
  private isRecognitionActive: boolean = false;
  private sttWatchdogTimer: ReturnType<typeof setInterval> | null = null;
  private restartTimeout: ReturnType<typeof setTimeout> | null = null;

  // STT Buffer Management & Speech Tracking
  private lastSpokenText: string = '';
  private turnAccumulatedText: string = '';
  private speechSilenceTimer: ReturnType<typeof setTimeout> | null = null;
  private isAiSpeaking: boolean = false;
  private recentAiSpokenTexts: string[] = [];
  private aiSpeakingCooldownTimer: ReturnType<typeof setTimeout> | null = null;
  private isWhisperProcessing: boolean = false;
  private lastInterimProcessTime: number = 0;
  private mobileIdleSilenceCount: number = 0;

  // Microphone Permission Tracking
  private micPermissionListeners: Set<(needed: boolean) => void> = new Set();
  private micPermissionNeeded: boolean = false;

  // VAD Interruption Configuration
  private vadInterruptionEnabled: boolean = true;
  private onVadInterrupt: (() => void) | null = null;
  private vadInterruptStreak: number = 0;

  public setVadInterruption(enabled: boolean, onInterrupt?: () => void): void {
    this.vadInterruptionEnabled = enabled;
    if (onInterrupt) {
      this.onVadInterrupt = onInterrupt;
    }
  }

  public getVadInterruptionEnabled(): boolean {
    return this.vadInterruptionEnabled;
  }

  private triggerVadInterruption(): void {
    if (!this.vadInterruptionEnabled) return;
    this.isAiSpeaking = false;
    this.vadInterruptStreak = 0;
    if (this.aiSpeakingCooldownTimer) {
      clearTimeout(this.aiSpeakingCooldownTimer);
      this.aiSpeakingCooldownTimer = null;
    }
    this.setWorkletGate(false);
    this.clearSttBuffers();
    if (this.onInterimTranscript) {
      this.onInterimTranscript('');
    }
    if (this.onVadInterrupt) {
      this.onVadInterrupt();
    }
    // Restart SpeechRecognition immediately to listen to the user who just interrupted
    this.initSpeechRecognition(this.lastLanguageCode);
  }

  public setAiSpeaking(isSpeaking: boolean): void {
    if (this.aiSpeakingCooldownTimer) {
      clearTimeout(this.aiSpeakingCooldownTimer);
      this.aiSpeakingCooldownTimer = null;
    }

    if (isSpeaking) {
      this.isAiSpeaking = true;
      this.vadInterruptStreak = 0;

      // Always abort SpeechRecognition while AI is talking so STT NEVER transcribes speaker output
      this.abortSpeechRecognition();
      this.clearSttBuffers();
      if (this.onInterimTranscript) {
        this.onInterimTranscript('');
      }

      if (this.vadInterruptionEnabled) {
        // Keep worklet un-gated so amplitude VAD can detect loud intentional human voice to interrupt
        this.setWorkletGate(false);
      } else {
        this.setWorkletGate(true);
      }
    } else {
      // If AI was not speaking and no cooldown was running, ignore initial/redundant player subscription
      if (!this.isAiSpeaking && !this.aiSpeakingCooldownTimer) {
        return;
      }

      this.clearSttBuffers();
      if (this.onInterimTranscript) {
        this.onInterimTranscript('');
      }
      // Hold isAiSpeaking for 300ms after audio playback ends to block room reverberations
      this.aiSpeakingCooldownTimer = setTimeout(() => {
        this.isAiSpeaking = false;
        this.aiSpeakingCooldownTimer = null;
        this.setWorkletGate(false);
        this.clearSttBuffers();
        this.mobileIdleSilenceCount = 0;
        if (this.shouldUseNativeSTT()) {
          if (this.isRecording && !this.isMuted && !this.isSystemPaused && !this.isRecognitionActive && !this.isRecognitionStarting) {
            this.initSpeechRecognition(this.lastLanguageCode);
          }
        }
      }, 300);
    }
  }

  public recordAiSpokenText(text: string): void {
    if (!text || !text.trim()) return;
    const clean = text.toLowerCase().replace(/[^\w\s]/g, ' ').trim();
    if (clean.length > 0) {
      this.recentAiSpokenTexts.push(clean);
      if (this.recentAiSpokenTexts.length > 6) {
        this.recentAiSpokenTexts.shift();
      }
    }
  }

  public isEchoOfAi(transcript: string): boolean {
    // If AI is NOT currently speaking and not in post-speech cooldown, speakers are quiet -> NEVER block user speech!
    if (!this.isAiSpeaking && !this.aiSpeakingCooldownTimer) {
      return false;
    }

    if (!transcript || !transcript.trim()) return false;
    const clean = transcript.toLowerCase().replace(/[^\w\s]/g, ' ').trim();
    if (!clean) return false;

    // Check against what the AI is currently speaking / recently spoke
    for (const aiText of this.recentAiSpokenTexts) {
      if (!aiText) continue;

      // 1. Direct containment: If the AI is saying "good question here's what you need...",
      // and the mic picks up "good", "question", "good question", or "energy", it is 100% speaker echo!
      if (aiText.includes(clean) || clean.includes(aiText)) {
        return true;
      }

      // 2. Word-by-word containment: If all words the mic picked up exist in the AI's sentence
      const transcriptWords = clean.split(/\s+/).filter((w) => w.length > 0);
      const aiWords = new Set(aiText.split(/\s+/).filter((w) => w.length > 0));
      if (transcriptWords.length > 0 && transcriptWords.every((w) => aiWords.has(w))) {
        return true;
      }

      // 3. Word-level overlap match: if >= 50% overlap with current AI speech
      let matchCount = 0;
      for (const w of transcriptWords) {
        if (aiWords.has(w)) {
          matchCount++;
        }
      }
      if (transcriptWords.length > 0 && matchCount / transcriptWords.length >= 0.5) {
        return true;
      }
    }

    return false;
  }

  public setLastAiText(text: string): void {
    this.recordAiSpokenText(text);
  }

  constructor() {
    if (typeof window !== 'undefined') {
      const unlockAudio = () => {
        this.unlockAudioContext();
      };
      window.addEventListener('pointerdown', unlockAudio, { passive: true });
      window.addEventListener('click', unlockAudio, { passive: true });
      window.addEventListener('touchstart', unlockAudio, { passive: true });
      window.addEventListener('touchend', unlockAudio, { passive: true });
      window.addEventListener('keydown', unlockAudio, { passive: true });

      // Handle visibilitychange & focus to resume suspended audio on mobile tab switch
      const handleVisibilityOrFocus = () => {
        if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
          this.recoverAudioPipeline();
        }
      };
      document.addEventListener('visibilitychange', handleVisibilityOrFocus);
      window.addEventListener('focus', handleVisibilityOrFocus);

      // Only use Whisper if native SpeechRecognition is not supported (e.g. Firefox)
      whisperSTTService.subscribeStatus((event) => {
        if (!this.hasNativeSpeechRecognition()) {
          if (event.status === WhisperModelStatus.READY) {
            console.log('[AudioRecorder] Whisper fallback ready');
          }
        }
      });
    }
  }

  private async recoverAudioPipeline(): Promise<void> {
    if (!this.isRecording || this.isMuted || this.isSystemPaused) return;

    try {
      if (
        this.audioContext &&
        (this.audioContext.state === 'suspended' || (this.audioContext.state as string) === 'interrupted')
      ) {
        await this.audioContext.resume().catch(() => {});
      }

      // Check if media stream audio tracks ended or muted during backgrounding
      if (this.mediaStream) {
        const audioTracks = this.mediaStream.getAudioTracks();
        const hasLiveTrack = audioTracks.some((t) => t.readyState === 'live');
        if (!hasLiveTrack) {
          console.warn('[AudioRecorder] Audio tracks ended during backgrounding, recovering stream...');
          const newStream = await this.getMediaStreamWithFallback();
          if (newStream) {
            this.mediaStream = newStream;
            await this.setupAudioNodesWithStream(newStream);
          }
        }
      }

      // Ensure STT is active
      if (this.shouldUseNativeSTT()) {
        this.ensureSpeechRecognitionRunning();
      }
    } catch (e) {
      console.warn('[AudioRecorder] Pipeline recovery error:', e);
    }
  }

  private abortSpeechRecognition(): void {
    if (this.speechRecognition) {
      try {
        this.speechRecognition.onstart = null;
        this.speechRecognition.onresult = null;
        this.speechRecognition.onerror = null;
        this.speechRecognition.onend = null;
        this.speechRecognition.abort();
        this.speechRecognition.stop();
      } catch {}
      this.speechRecognition = null;
    }
    this.isRecognitionStarting = false;
    this.isRecognitionActive = false;
  }

  /**
   * Industry-standard Web Audio Unlocker (critical for iOS Safari & mobile Chrome).
   * Primes and resumes AudioContext synchronously during a direct user touch/click gesture.
   */
  public unlockAudioContext(): void {
    if (typeof window === 'undefined') return;
    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;

      if (!this.audioContext || this.audioContext.state === 'closed') {
        this.audioContext = new AudioContextClass();
      }

      if (this.audioContext.state === 'suspended') {
        this.audioContext.resume().catch((err) => {
          console.warn('[AudioRecorder] AudioContext resume failed on gesture:', err);
        });
      }

      // Play a short silent buffer to force iOS audio routing activation
      const buffer = this.audioContext.createBuffer(1, 1, 22050);
      const source = this.audioContext.createBufferSource();
      source.buffer = buffer;
      source.connect(this.audioContext.destination);
      source.start(0);
    } catch {
      // Safe catch for unlock
    }
  }

  /**
   * Diagnostic inspector for Secure Context (HTTPS vs HTTP) and MediaDevices support.
   */
  public getSecureContextStatus(): SecureContextStatus {
    if (typeof window === 'undefined') {
      return {
        isSecure: false,
        isLocalhost: false,
        protocol: '',
        origin: '',
        hasMediaDevices: false,
        hasGetUserMedia: false,
      };
    }

    const hostname = window.location.hostname;
    const isLocalhost = Boolean(
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '[::1]'
    );

    const isSecure = Boolean(window.isSecureContext || window.location.protocol === 'https:' || isLocalhost);
    const hasMediaDevices = Boolean(typeof navigator !== 'undefined' && navigator.mediaDevices);
    const legacyNav = (typeof navigator !== 'undefined' ? (navigator as unknown as LegacyNavigator) : {}) as LegacyNavigator;
    const hasGetUserMedia = Boolean(
      (typeof navigator !== 'undefined' && navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function') ||
      typeof legacyNav.getUserMedia === 'function' ||
      typeof legacyNav.webkitGetUserMedia === 'function' ||
      typeof legacyNav.mozGetUserMedia === 'function' ||
      typeof legacyNav.msGetUserMedia === 'function'
    );

    let errorHelp: string | undefined = undefined;
    if (!isSecure && !isLocalhost) {
      errorHelp =
        `Insecure HTTP Context: Mobile browsers block microphone on HTTP (${window.location.origin}). ` +
        `Workaround for Chrome on Android: Enable chrome://flags/#unsafely-treat-insecure-origin-as-secure for "${window.location.origin}" and relaunch. ` +
        `Or run dev server with HTTPS (npx next dev --experimental-https) or use ngrok.`;
    }

    return {
      isSecure,
      isLocalhost,
      protocol: window.location.protocol,
      origin: window.location.origin,
      hasMediaDevices,
      hasGetUserMedia,
      errorHelp,
    };
  }

  // --- Public API: Speech State ---

  public subscribeSpeechState(listener: SpeechStateCallback): () => void {
    this.speechListeners.add(listener);
    listener(this.currentlySpeaking);
    return () => {
      this.speechListeners.delete(listener);
    };
  }

  private notifySpeechState(isSpeaking: boolean): void {
    if (this.currentlySpeaking !== isSpeaking) {
      this.currentlySpeaking = isSpeaking;
      this.speechListeners.forEach((fn) => fn(isSpeaking));
    }
  }

  private isMobileDevice(): boolean {
    if (typeof navigator === 'undefined') return false;
    const ua = navigator.userAgent;
    const isTouch = typeof navigator.maxTouchPoints === 'number' && navigator.maxTouchPoints > 1;
    const isIpadOS = /Macintosh/i.test(ua) && isTouch;
    return /Mobi|Android|iPhone|iPad|iPod/i.test(ua) || isIpadOS;
  }

  private isIosDevice(): boolean {
    if (typeof navigator === 'undefined') return false;
    const ua = navigator.userAgent;
    const isTouch = typeof navigator.maxTouchPoints === 'number' && navigator.maxTouchPoints > 1;
    const isIpadOS = /Macintosh/i.test(ua) && isTouch;
    return /iPhone|iPad|iPod/i.test(ua) || isIpadOS;
  }

  /**
   * Filters out known Whisper hallucinations that occur during silence, breathing, or background noise.
   */
  private isWhisperHallucination(text: string): boolean {
    const clean = text.toLowerCase().trim().replace(/[.,!?;:"'(){}\[\]]/g, '');
    if (!clean || clean.length < 2) return true;

    const hallucinations = new Set([
      'thank you for watching',
      'thanks for watching',
      'thank you',
      'thanks',
      'subtitles by',
      'amaraorg',
      'please subscribe',
      'subscribe',
      'like and subscribe',
      'bye',
      'goodbye',
      'you',
      'watching',
      'blank_audio',
      'music',
      'silence',
      'applause',
      'laughter',
    ]);

    if (hallucinations.has(clean)) return true;

    // Check for repetitive word loops (e.g. "you you you you you" or "the the the")
    const words = clean.split(/\s+/);
    if (words.length >= 3 && words.every((w) => w === words[0])) {
      return true;
    }

    return false;
  }

  private cleanSpeechDuplications(text: string): string {
    if (!text) return '';
    let s = text.trim();
    // 1. Remove duplicate adjacent words (case-insensitive, e.g. "hello hello" -> "hello", "can can you" -> "can you")
    s = s.replace(/\b(\w+)\s+\1\b/gi, '$1');
    // 2. Remove whitespace before punctuation (e.g. "hello ." -> "hello.", "student ," -> "student,")
    s = s.replace(/\s+([.,!?;:])/g, '$1');
    // 3. Normalize multiple whitespace into single space
    s = s.replace(/\s+/g, ' ').trim();
    return s;
  }

  private hasNativeSpeechRecognition(): boolean {
    if (typeof window === 'undefined') return false;
    const win = window as unknown as {
      SpeechRecognition?: unknown;
      webkitSpeechRecognition?: unknown;
    };
    return !!(win.SpeechRecognition || win.webkitSpeechRecognition);
  }

  /**
   * STT Engine Selection:
   * - Desktop: Whisper in-browser WebWorker is the MAIN STT engine (native WebSpeech is only emergency fallback).
   * - Mobile: Local WebSpeech (webkitSpeechRecognition) is used as the fallback when Whisper is not ready
   *   to save CPU/memory and avoid downloading models on mobile.
   * - In all cases: Zero audio is sent to external LLMs/servers.
   */
  private shouldUseNativeSTT(): boolean {
    if (this.isMobileDevice()) {
      // On mobile: use local native WebSpeech as the fallback when Whisper is not ready
      if (!whisperSTTService.isReady() && this.hasNativeSpeechRecognition()) {
        return true;
      }
      return !whisperSTTService.isReady() && this.hasNativeSpeechRecognition();
    }

    // On desktop: Whisper is the MAIN voice engine (NOT the fallback).
    // Native WebSpeech is only used if WebWorkers/Whisper cannot run in this environment.
    if (typeof Worker === 'undefined' && this.hasNativeSpeechRecognition()) {
      return true;
    }
    return false;
  }

  public getHasNativeSpeechRecognition(): boolean {
    return this.hasNativeSpeechRecognition();
  }

  public getIsMobileDevice(): boolean {
    return this.isMobileDevice();
  }

  public subscribeMicPermissionState(listener: (needed: boolean) => void): () => void {
    this.micPermissionListeners.add(listener);
    listener(this.micPermissionNeeded);
    return () => {
      this.micPermissionListeners.delete(listener);
    };
  }

  public getMicPermissionNeeded(): boolean {
    return this.micPermissionNeeded;
  }

  private setMicPermissionNeeded(needed: boolean): void {
    if (this.micPermissionNeeded !== needed) {
      this.micPermissionNeeded = needed;
      this.micPermissionListeners.forEach((fn) => fn(needed));
    }
  }

  public isSpeechSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return true; // We always support speech (either native or Whisper)
  }

  // --- Worklet Gate ---

  private setWorkletGate(gated: boolean): void {
    if (this.audioWorkletNode) {
      this.audioWorkletNode.port.postMessage({ type: 'gate', value: gated });
    }
  }

  // --- STT Buffer Management ---

  private clearSttBuffers(): void {
    this.lastSpokenText = '';
    this.turnAccumulatedText = '';
    this.whisperTurnFloat32Chunks = [];
    this.isTurnFinalizing = false;
    if (this.speechSilenceTimer) {
      clearTimeout(this.speechSilenceTimer);
      this.speechSilenceTimer = null;
    }
  }

  private async processWhisperSpeechTurn(): Promise<void> {
    if (this.isMuted || this.whisperTurnFloat32Chunks.length === 0 || this.isAiSpeaking || this.aiSpeakingCooldownTimer) {
      this.whisperTurnFloat32Chunks = [];
      return;
    }

    const chunks = this.whisperTurnFloat32Chunks;
    this.whisperTurnFloat32Chunks = [];

    let totalLength = 0;
    for (const c of chunks) totalLength += c.length;
    // Require at least 0.25 seconds of speech audio (4000 samples at 16kHz) to avoid processing tiny background clicks
    if (totalLength < 4000) return;

    const merged = new Float32Array(totalLength);
    let offset = 0;
    for (const c of chunks) {
      merged.set(c, offset);
      offset += c.length;
    }

    this.isWhisperProcessing = true;
    try {
      if (!whisperSTTService.isReady()) {
        console.warn('[AudioRecorder] Client-side Whisper is not ready yet. Audio turn skipped to guarantee zero audio is sent over network.');
        return;
      }
      const text = await whisperSTTService.transcribe(merged, this.lastLanguageCode, false);

      const cleaned = this.cleanSpeechDuplications(text);
      if (
        cleaned.length >= MIN_TURN_LENGTH &&
        !this.isMuted &&
        !this.isAiSpeaking &&
        !this.aiSpeakingCooldownTimer &&
        !this.isEchoOfAi(cleaned) &&
        !this.isWhisperHallucination(cleaned)
      ) {
        this.lastSpokenText = cleaned;
        if (this.onInterimTranscript) {
          this.onInterimTranscript(cleaned);
        }

        // VAD already confirmed silence (hangover chunks elapsed).
        // Trigger turn completion quickly (150ms buffer) instead of waiting another full TURN_SILENCE_MS.
        if (this.speechSilenceTimer) clearTimeout(this.speechSilenceTimer);
        this.speechSilenceTimer = setTimeout(() => {
          this.triggerTurnComplete(true);
        }, 150);
      }
    } catch (err) {
      console.warn('[AudioRecorder] Speech turn transcription warning:', err);
      // Automatic Failover on desktop: If Whisper fails mid-session, immediately fall back to native WebSpeech
      if (!this.isMobileDevice() && this.hasNativeSpeechRecognition()) {
        console.log('[AudioRecorder] Failing over to native WebSpeech recognition');
        this.ensureSpeechRecognitionRunning();
      }
    } finally {
      this.isWhisperProcessing = false;
    }
  }

  private async triggerWhisperInterim(): Promise<void> {
    if (this.whisperTurnFloat32Chunks.length === 0 || this.isAiSpeaking || this.isMuted) return;
    
    // Copy current chunks to process without clearing the main buffer
    const chunks = [...this.whisperTurnFloat32Chunks];
    let totalLength = 0;
    for (const c of chunks) totalLength += c.length;
    if (totalLength < 1600) return;

    const merged = new Float32Array(totalLength);
    let offset = 0;
    for (const c of chunks) {
      merged.set(c, offset);
      offset += c.length;
    }

    this.isWhisperProcessing = true;
    try {
      const text = await whisperSTTService.transcribe(merged, this.lastLanguageCode, true);
      const cleaned = this.cleanSpeechDuplications(text);
      if (
        cleaned.length >= MIN_TURN_LENGTH &&
        !this.isEchoOfAi(cleaned) &&
        !this.isWhisperHallucination(cleaned)
      ) {
        if (this.onInterimTranscript) {
          this.onInterimTranscript(cleaned);
        }
      }
    } catch (err) {
      console.warn('[AudioRecorder] Interim whisper error:', err);
    } finally {
      this.isWhisperProcessing = false;
    }
  }

  private triggerTurnComplete(force: boolean = false): void {
    if (this.isMuted || !this.isRecording || this.isSystemPaused) {
      this.clearSttBuffers();
      this.clearRecordedAudio();
      return;
    }

    // If user is actively producing voice according to VAD, extend silence timer so we never cut them off.
    // NOTE: Only apply VAD hold if NOT forced, NOT on mobile, and NOT using native STT where VAD worklet is inactive.
    if (!force && this.currentlySpeaking && !this.shouldUseNativeSTT() && !this.isMobileDevice()) {
      if (this.speechSilenceTimer) clearTimeout(this.speechSilenceTimer);
      this.speechSilenceTimer = setTimeout(() => {
        this.triggerTurnComplete();
      }, 500);
      return;
    }

    if (this.isWhisperProcessing) {
      if (this.speechSilenceTimer) clearTimeout(this.speechSilenceTimer);
      this.speechSilenceTimer = setTimeout(() => {
        this.triggerTurnComplete();
      }, 200);
      return;
    }

    if (this.isTurnFinalizing) return;
    this.isTurnFinalizing = true;

    try {
      if (this.speechSilenceTimer) {
        clearTimeout(this.speechSilenceTimer);
        this.speechSilenceTimer = null;
      }
      const finalText = this.lastSpokenText.trim();
      this.clearSttBuffers();
      this.currentlySpeaking = false;
      this.notifySpeechState(false);

      // Ensure finalText is not an acoustic speaker echo
      if (this.isEchoOfAi(finalText)) {
        console.log('[AudioRecorder] Dropped final speech turn because it matched AI echo:', finalText);
        return;
      }

      // Self-heal isAiSpeaking state if audio player is no longer playing
      if (this.isAiSpeaking && !audioPlayerService.getIsPlaying() && !this.aiSpeakingCooldownTimer) {
        this.isAiSpeaking = false;
      }

      if (this.isAiSpeaking || this.aiSpeakingCooldownTimer) {
        return;
      }

      const now = Date.now();
      const isDuplicate = finalText === this.lastSentText && (now - this.lastSentTime < 1200);

      if (finalText && finalText.length >= MIN_TURN_LENGTH && !isDuplicate && this.onTurnComplete) {
        this.lastSentText = finalText;
        this.lastSentTime = now;

        if (this.onInterimTranscript) {
          this.onInterimTranscript('');
        }

        // On desktop, hard reset SpeechRecognition instance so browser internal event.results buffer is completely purged.
        // On mobile, abort until backend response / tutor speaks so Android does not emit a redundant prompt chime right after speaking.
        if (!this.isMobileDevice()) {
          this.initSpeechRecognition(this.lastLanguageCode);
        } else {
          this.abortSpeechRecognition();
        }

        this.onTurnComplete(finalText);
      }
    } finally {
      this.isTurnFinalizing = false;
    }
  }

  /**
   * Immediately finalizes and dispatches any accumulated user speech turn to the backend.
   * Useful when user releases a push-to-talk button, taps the speech pill, or finishes speaking.
   */
  public finalizeUserSpeechTurn(force: boolean = true): boolean {
    if (this.speechSilenceTimer) {
      clearTimeout(this.speechSilenceTimer);
      this.speechSilenceTimer = null;
    }
    if (force) {
      this.currentlySpeaking = false;
    }
    const text = (this.lastSpokenText || this.turnAccumulatedText || '').trim();
    if (text.length >= MIN_TURN_LENGTH && !this.isEchoOfAi(text)) {
      this.triggerTurnComplete(force);
      return true;
    }
    return false;
  }

  // --- Speech Recognition Lifecycle & Self-Healing Machine ---

  public ensureSpeechRecognitionRunning(): void {
    if (!this.isRecording || this.isMuted || this.isSystemPaused || this.isAiSpeaking || this.aiSpeakingCooldownTimer) return;

    if (this.isRecognitionActive || this.isRecognitionStarting) {
      return;
    }

    this.initSpeechRecognition(this.lastLanguageCode);
  }

  private scheduleSpeechRecognitionRestart(delayMs: number = 100): void {
    if (!this.isRecording || this.isMuted || this.isSystemPaused || this.isAiSpeaking || this.aiSpeakingCooldownTimer) return;
    if (this.restartTimeout) clearTimeout(this.restartTimeout);

    this.restartTimeout = setTimeout(() => {
      this.restartTimeout = null;
      if (this.isRecording && !this.isMuted && !this.isSystemPaused && !this.isAiSpeaking && !this.aiSpeakingCooldownTimer && !this.isRecognitionActive && !this.isRecognitionStarting) {
        this.initSpeechRecognition(this.lastLanguageCode);
      }
    }, delayMs);
  }

  private startSttWatchdog(): void {
    this.stopSttWatchdog();
    // NEVER run periodic watchdog on mobile devices.
    // In Android Chrome, each SpeechRecognition.start() triggers an audible OS chime ("peep")
    // and aborts active speech turns.
    if (this.isMobileDevice()) return;

    this.sttWatchdogTimer = setInterval(() => {
      // If Whisper is handling STT, native watchdog should not run
      if (!this.shouldUseNativeSTT()) return;

      if (this.isRecording && !this.isMuted && !this.isSystemPaused && !this.isAiSpeaking && !this.aiSpeakingCooldownTimer) {
        if (!this.isRecognitionActive && !this.isRecognitionStarting) {
          this.initSpeechRecognition(this.lastLanguageCode);
        }
      }
    }, 2500);
  }

  private stopSttWatchdog(): void {
    if (this.sttWatchdogTimer) {
      clearInterval(this.sttWatchdogTimer);
      this.sttWatchdogTimer = null;
    }
  }

  private initSpeechRecognition(languageCode: string = 'en-US'): void {
    if (!this.isRecording || this.isMuted || this.isSystemPaused || this.isAiSpeaking || this.aiSpeakingCooldownTimer) {
      this.isRecognitionStarting = false;
      this.isRecognitionActive = false;
      return;
    }

    // On mobile when Whisper is ready, skip native WebSpeech entirely — Whisper handles STT.
    // On desktop, or mobile without Whisper ready, use native WebSpeech for zero-latency streaming.
    if (!this.shouldUseNativeSTT()) {
      this.abortSpeechRecognition();
      return;
    }

    // Clean up existing instance before recreating
    this.abortSpeechRecognition();

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRecognitionClass = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRecognitionClass) {
      return;
    }

    this.isRecognitionStarting = true;

    try {
      const recognition = new SpeechRecognitionClass();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = languageCode;

      recognition.onstart = () => {
        this.isRecognitionStarting = false;
        this.isRecognitionActive = true;
        this.setMicPermissionNeeded(false);
        console.log(`[WebSpeech] Native recognition started successfully (${languageCode}, continuous=${recognition.continuous})`);
      };

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        if (!this.isRecording || this.isMuted || this.isSystemPaused) {
          this.clearSttBuffers();
          return;
        }

        // Self-heal isAiSpeaking state if audio player is no longer playing
        if (this.isAiSpeaking && !audioPlayerService.getIsPlaying() && !this.aiSpeakingCooldownTimer) {
          this.isAiSpeaking = false;
        }

        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = 0; i < event.results.length; i++) {
          const res = event.results[i];
          const transcript = res[0]?.transcript || '';
          if (!transcript.trim()) continue;

          const text = transcript.trim();
          if (res.isFinal) {
            // Deduplicate against prior final segments (common on Android Chrome)
            if (finalTranscript && text.toLowerCase().startsWith(finalTranscript.toLowerCase())) {
              finalTranscript = text;
            } else if (!finalTranscript || !finalTranscript.toLowerCase().endsWith(text.toLowerCase())) {
              finalTranscript = finalTranscript ? `${finalTranscript} ${text}` : text;
            }
          } else {
            if (interimTranscript && text.toLowerCase().startsWith(interimTranscript.toLowerCase())) {
              interimTranscript = text;
            } else if (!interimTranscript || !interimTranscript.toLowerCase().endsWith(text.toLowerCase())) {
              interimTranscript = interimTranscript ? `${interimTranscript} ${text}` : text;
            }
          }
        }

        // If interimTranscript already starts with finalTranscript, don't duplicate
        let newSpeech = '';
        if (finalTranscript && interimTranscript) {
          if (interimTranscript.toLowerCase().startsWith(finalTranscript.toLowerCase())) {
            newSpeech = interimTranscript;
          } else if (finalTranscript.toLowerCase().endsWith(interimTranscript.toLowerCase())) {
            newSpeech = finalTranscript;
          } else {
            newSpeech = `${finalTranscript} ${interimTranscript}`.trim();
          }
        } else {
          newSpeech = (finalTranscript || interimTranscript).trim();
        }

        if (!newSpeech) return;
        newSpeech = this.cleanSpeechDuplications(newSpeech);

        // Reset idle silence counter because user is actively speaking
        this.mobileIdleSilenceCount = 0;

        const currentSessionText = this.turnAccumulatedText
          ? TextFormattingService.mergeSpeechTranscripts(this.turnAccumulatedText, newSpeech)
          : newSpeech;

        const cleanedCurrent = this.cleanSpeechDuplications(currentSessionText);

        // CRITICAL: Filter out speaker echo (TTS picked up by microphone)
        if (this.isEchoOfAi(cleanedCurrent)) {
          return;
        }

        if (this.isAiSpeaking) {
          if (this.vadInterruptionEnabled && cleanedCurrent.length >= 2) {
            this.triggerVadInterruption();
          } else {
            return;
          }
        }

        this.notifySpeechState(true);
        this.lastSpokenText = cleanedCurrent;

        if (this.onInterimTranscript) {
          this.onInterimTranscript(this.lastSpokenText);
        }

        if (this.speechSilenceTimer) clearTimeout(this.speechSilenceTimer);
        this.speechSilenceTimer = setTimeout(() => {
          this.triggerTurnComplete();
        }, TURN_SILENCE_MS);
      };

      recognition.onerror = (e: SpeechRecognitionErrorEvent) => {
        this.isRecognitionStarting = false;
        this.isRecognitionActive = false;
        console.warn('[WebSpeech][ERROR EVENT]:', {
          error: e.error,
          message: e.message,
          isMobile: this.isMobileDevice(),
          isIos: this.isIosDevice(),
          isSecureContext: typeof window !== 'undefined' ? window.isSecureContext : false,
        });

        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
          this.setMicPermissionNeeded(true);
          return;
        }

        // On mobile: NEVER schedule automatic restarts on error or silence timeout!
        // Android Chrome fires 'no-speech' or 'aborted' during normal conversational pauses;
        // scheduling an automatic 3-second restart creates a continuous chime/peeping loop.
        if (this.isMobileDevice()) {
          return;
        }

        if (e.error === 'no-speech' || e.error === 'aborted') {
          return;
        }

        this.scheduleSpeechRecognitionRestart(300);
      };

      recognition.onend = () => {
        this.isRecognitionStarting = false;
        this.isRecognitionActive = false;

        // If user finished speaking and recognition ended (e.g. Android Chrome ended utterance):
        if (this.lastSpokenText && this.lastSpokenText.trim().length >= MIN_TURN_LENGTH) {
          if (this.speechSilenceTimer) clearTimeout(this.speechSilenceTimer);

          if (this.isMobileDevice()) {
            // On mobile, the utterance is complete when onend fires.
            // Dispatch immediately with force = true so ambient noise never delays sending!
            this.speechSilenceTimer = setTimeout(() => {
              this.triggerTurnComplete(true);
            }, 300);
            return;
          }

          // Desktop behavior:
          this.speechSilenceTimer = setTimeout(() => {
            this.triggerTurnComplete();
          }, TURN_SILENCE_MS);

          if (this.isRecording && !this.isMuted && !this.isSystemPaused && !this.isAiSpeaking) {
            this.turnAccumulatedText = this.lastSpokenText;
            this.scheduleSpeechRecognitionRestart(150);
          }
          return;
        }

        // If no speech was detected (idle pause):
        if (this.isRecording && !this.isMuted && !this.isSystemPaused && (!this.isAiSpeaking || this.vadInterruptionEnabled)) {
          if (this.isMobileDevice()) {
            // On mobile, if idle and recognition ended, restart at most ONCE after a quiet pause.
            // If the user remains silent, stay quiet and wait for the user to speak or next AI turn,
            // completely avoiding periodic peep chime loops.
            if (this.mobileIdleSilenceCount < 1) {
              this.mobileIdleSilenceCount++;
              this.scheduleSpeechRecognitionRestart(6000);
            }
          } else {
            this.scheduleSpeechRecognitionRestart(250);
          }
        }
      };

      this.speechRecognition = recognition;
      recognition.start();
    } catch (err) {
      this.isRecognitionStarting = false;
      this.isRecognitionActive = false;
      const errObj = err instanceof Error ? err : new Error(String(err));
      console.error('[WebSpeech][START_EXCEPTION] Could not start speech recognition:', {
        name: errObj.name,
        message: errObj.message,
        isIos: this.isIosDevice(),
        isMobile: this.isMobileDevice(),
      });
      if (!this.isMobileDevice()) {
        this.scheduleSpeechRecognitionRestart(400);
      }
    }
  }

  private async setupAudioNodesWithStream(stream: MediaStream): Promise<void> {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

    if (!this.audioContext || this.audioContext.state === 'closed') {
      this.audioContext = new AudioContextClass();
      this.audioContext.onstatechange = () => {
        if (
          this.audioContext &&
          (this.audioContext.state === 'suspended' || (this.audioContext.state as string) === 'interrupted') &&
          this.isRecording &&
          !this.isMuted
        ) {
          this.audioContext.resume().catch(() => {});
        }
      };
    }

    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume().catch(() => {});
    }

    const WORKLET_CODE = `
class RecorderWorklet extends AudioWorkletProcessor {
  constructor() {
    super();
    this.bufferSize = 4096;
    this.buffer = new Float32Array(this.bufferSize);
    this.bufferIndex = 0;
    this.gated = false;
    this.port.onmessage = (event) => {
      if (event.data && event.data.type === 'gate') {
        this.gated = !!event.data.value;
      }
    };
  }

  process(inputs, outputs, parameters) {
    const input = inputs[0];
    if (!input || !input.length || this.gated) return true;
    const channelData = input[0];
    for (let i = 0; i < channelData.length; i++) {
      this.buffer[this.bufferIndex++] = channelData[i];
      if (this.bufferIndex >= this.bufferSize) {
        this.port.postMessage({ samples: this.buffer.slice(0), gated: this.gated });
        this.bufferIndex = 0;
      }
    }
    return true;
  }
}
registerProcessor('recorder-worklet', RecorderWorklet);
`;

    let workletRegistered = false;
    try {
      const blob = new Blob([WORKLET_CODE], { type: 'application/javascript' });
      const blobUrl = URL.createObjectURL(blob);
      try {
        if (this.audioContext && this.audioContext.audioWorklet) {
          await this.audioContext.audioWorklet.addModule(blobUrl);
          workletRegistered = true;
        }
      } finally {
        setTimeout(() => {
          try {
            URL.revokeObjectURL(blobUrl);
          } catch {}
        }, 5000);
      }
    } catch (blobErr) {
      try {
        if (this.audioContext && this.audioContext.audioWorklet) {
          await this.audioContext.audioWorklet.addModule('/worklets/recorder.worklet.js');
          workletRegistered = true;
        }
      } catch (staticErr) {
        console.warn('[AudioRecorder] Worklet loading failed:', blobErr, staticErr);
      }
    }

    if (this.audioContext && this.audioContext.state !== 'closed') {
      this.mediaStreamSource = this.audioContext.createMediaStreamSource(stream);

      if (workletRegistered) {
        try {
          this.audioWorkletNode = new AudioWorkletNode(this.audioContext, 'recorder-worklet');
        } catch (e) {
          console.warn('[AudioRecorder] Could not create AudioWorkletNode:', e);
          this.audioWorkletNode = null;
        }
      }

      let hasSpokenInTurn = false;

      const handleAudioSamples = (inputBuffer: Float32Array, isGated: boolean) => {
        if (!this.isRecording || this.isMuted || this.isSystemPaused || !this.onAudioData) return;

        let maxAmplitude = 0;
        for (let i = 0; i < inputBuffer.length; i++) {
          const abs = Math.abs(inputBuffer[i]);
          if (abs > maxAmplitude) maxAmplitude = abs;
        }

        // VAD Interruption Check while AI is speaking
        if (this.isAiSpeaking) {
          if (this.vadInterruptionEnabled && maxAmplitude > 0.12) {
            this.vadInterruptStreak++;
            if (this.vadInterruptStreak >= 5) {
              this.vadInterruptStreak = 0;
              this.triggerVadInterruption();
            }
          } else {
            this.vadInterruptStreak = 0;
          }
          return;
        }

        if (this.aiSpeakingCooldownTimer) return;

        if (!isGated && maxAmplitude > VAD_THRESHOLD) {
          this.speechChunksCount++;
          if (this.speechChunksCount >= 2) {
            this.notifySpeechState(true);
            this.currentlySpeaking = true;
            hasSpokenInTurn = true;
          }
          this.silenceChunksCount = 0;
        } else {
          this.speechChunksCount = 0;
          this.silenceChunksCount++;
          if (this.silenceChunksCount >= VAD_HANGOVER_CHUNKS) {
            this.notifySpeechState(false);
            this.currentlySpeaking = false;

            if (hasSpokenInTurn) {
              hasSpokenInTurn = false;
              this.silenceChunksCount = 0;
              if (!this.shouldUseNativeSTT()) {
                this.processWhisperSpeechTurn();
              }
            }
          }
        }

        if (!isGated && this.silenceChunksCount < VAD_HANGOVER_CHUNKS) {
          const downsampled = this.downsampleBuffer(inputBuffer, this.audioContext?.sampleRate || 44100, 16000);
          if (!this.shouldUseNativeSTT() && (hasSpokenInTurn || this.currentlySpeaking)) {
            // Memory guard: cap buffer to ~45s (500 chunks) to prevent memory leaks
            if (this.whisperTurnFloat32Chunks.length < 500) {
              this.whisperTurnFloat32Chunks.push(downsampled);
            } else {
              hasSpokenInTurn = false;
              this.processWhisperSpeechTurn();
            }
            
            // Generate progressive interim results if local Whisper is ready
            const now = Date.now();
            if (whisperSTTService.isReady() && this.currentlySpeaking && !this.isWhisperProcessing && (now - this.lastInterimProcessTime > 1500) && this.whisperTurnFloat32Chunks.length > 10) {
              this.lastInterimProcessTime = now;
              this.triggerWhisperInterim();
            }
          }
          const pcm16Buffer = this.floatTo16BitPCM(downsampled);
          this.recordedChunks.push(pcm16Buffer);
          this.onAudioData(pcm16Buffer);
        }
      };

      if (this.audioWorkletNode) {
        this.audioWorkletNode.port.onmessage = (event: MessageEvent<{ samples: Float32Array; gated: boolean }>) => {
          handleAudioSamples(event.data.samples, event.data.gated);
        };
        this.mediaStreamSource.connect(this.audioWorkletNode);

        // WebKit iOS requirement: connect source and worklet to destination (muted) so WebKit engine keeps the audio pipeline running
        try {
          const dummyGain = this.audioContext.createGain();
          dummyGain.gain.value = 0;
          this.mediaStreamSource.connect(dummyGain);
          this.audioWorkletNode.connect(dummyGain);
          dummyGain.connect(this.audioContext.destination);
        } catch {}
      } else if (this.audioContext.createScriptProcessor) {
        const scriptNode = this.audioContext.createScriptProcessor(4096, 1, 1);
        this.scriptProcessorNode = scriptNode;
        scriptNode.onaudioprocess = (e) => {
          const channelData = e.inputBuffer.getChannelData(0);
          handleAudioSamples(new Float32Array(channelData), false);
        };
        this.mediaStreamSource.connect(scriptNode);
        scriptNode.connect(this.audioContext.destination);
      }
    }
  }

  /**
   * Robust multi-tier microphone stream acquirer with mobile & insecure-context error resilience.
   */
  private async getMediaStreamWithFallback(): Promise<MediaStream> {
    const status = this.getSecureContextStatus();

    if (!status.isSecure && !status.isLocalhost) {
      console.error(
        `[AudioRecorder][CRITICAL SECURE CONTEXT ERROR]:\n` +
        `========================================================================\n` +
        `Mobile browsers (iOS Safari & Android Chrome) block getUserMedia on unencrypted HTTP.\n` +
        `Current URL: ${status.origin}\n` +
        `isSecureContext: ${typeof window !== 'undefined' ? window.isSecureContext : false}\n` +
        `------------------------------------------------------------------------\n` +
        `TESTING FIXES FOR LOCAL NETWORK IP:\n` +
        `Option 1 (Android Chrome Flag):\n` +
        `  1. Open Chrome on Android and navigate to: chrome://flags/#unsafely-treat-insecure-origin-as-secure\n` +
        `  2. Enter: ${status.origin}\n` +
        `  3. Set dropdown to "Enabled" and tap "Relaunch"\n` +
        `Option 2 (Next.js HTTPS):\n` +
        `  Run dev server with HTTPS: npm run dev -- --experimental-https\n` +
        `Option 3 (HTTPS Tunnel):\n` +
        `  Run: npx localtunnel --port 3000  OR  ngrok http 3000\n` +
        `========================================================================`
      );
    }

    const constraintTiers: MediaStreamConstraints[] = [
      {
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      },
      {
        audio: {
          echoCancellation: true,
        },
      },
      {
        audio: true,
      },
    ];

    let lastError: Error | null = null;

    // 1. Try modern navigator.mediaDevices.getUserMedia
    if (typeof navigator !== 'undefined' && navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function') {
      for (const constraints of constraintTiers) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia(constraints);
          if (stream && stream.getAudioTracks().length > 0) {
            console.log('[AudioRecorder] Microphone stream acquired successfully with constraints:', constraints);
            return stream;
          }
        } catch (err) {
          const errorObj = err instanceof Error ? err : new Error(String(err));
          lastError = errorObj;
          console.error('[AudioRecorder][MEDIA_DEVICE_ERROR] getUserMedia attempt failed:', {
            constraints,
            errorName: errorObj.name,
            errorMessage: errorObj.message,
            isSecureContext: typeof window !== 'undefined' ? window.isSecureContext : false,
            userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
          });
        }
      }
    }

    // 2. Try legacy navigator.getUserMedia fallbacks
    const legacyNav = (typeof navigator !== 'undefined' ? (navigator as unknown as LegacyNavigator) : {}) as LegacyNavigator;
    const legacyMethod = legacyNav.getUserMedia || legacyNav.webkitGetUserMedia || legacyNav.mozGetUserMedia || legacyNav.msGetUserMedia;
    if (legacyMethod) {
      for (const constraints of constraintTiers) {
        try {
          const stream = await new Promise<MediaStream>((resolve, reject) => {
            legacyMethod.call(navigator, constraints, resolve, reject);
          });
          if (stream && stream.getAudioTracks().length > 0) {
            console.log('[AudioRecorder] Microphone acquired via legacy getUserMedia');
            return stream;
          }
        } catch (err) {
          const errorObj = err instanceof Error ? err : new Error(String(err));
          lastError = errorObj;
          console.error('[AudioRecorder][LEGACY_MEDIA_ERROR]', errorObj);
        }
      }
    }

    const fatalMessage = lastError?.message || (
      !status.isSecure && !status.isLocalhost
        ? `Insecure Context (${status.origin}): Mobile browser blocked microphone access. Enable chrome://flags/#unsafely-treat-insecure-origin-as-secure or use HTTPS.`
        : 'Microphone stream could not be obtained (permission denied or no audio device).'
    );

    const fatalError = new Error(fatalMessage);
    fatalError.name = lastError?.name || (status.isSecure ? 'NotFoundError' : 'SecurityError');
    throw fatalError;
  }

  public async requestPermissionAndStart(): Promise<boolean> {
    console.log('[AudioRecorder] requestPermissionAndStart triggered by direct user gesture');
    this.unlockAudioContext();

    if (this.shouldUseNativeSTT()) {
      this.isRecording = true;
      this.isMuted = false;
      this.silenceChunksCount = 0;
      this.setMicPermissionNeeded(false);

      this.initSpeechRecognition(this.lastLanguageCode);
      this.startSttWatchdog();
      return true;
    }

    try {
      const stream = await this.getMediaStreamWithFallback();

      if (stream) {
        this.mediaStream = stream;
        this.setMicPermissionNeeded(false);
        await this.setupAudioNodesWithStream(stream);

        this.isRecording = true;
        this.isMuted = false;
        this.silenceChunksCount = 0;
        return true;
      }
    } catch (err) {
      const errorObj = err instanceof Error ? err : new Error(String(err));
      console.error('[AudioRecorder][FATAL MIC PERMISSION ERROR]:', {
        name: errorObj.name,
        message: errorObj.message,
        isSecureContext: typeof window !== 'undefined' ? window.isSecureContext : false,
        origin: typeof window !== 'undefined' ? window.location.origin : '',
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
      });
      this.setMicPermissionNeeded(true);
      return false;
    }
    return false;
  }

  // --- Main Start ---

  public async start(
    onAudioData: AudioDataCallback,
    onInterimTranscript?: InterimTranscriptCallback,
    onTurnComplete?: (finalText: string) => void,
    languageCode: string = 'en-US'
  ): Promise<void> {
    if (this.isRecording || this.isStarting) return;
    this.isStarting = true;
    this.onAudioData = onAudioData;
    if (onInterimTranscript) this.onInterimTranscript = onInterimTranscript;
    if (onTurnComplete) this.onTurnComplete = onTurnComplete;
    this.lastLanguageCode = languageCode;

    try {
      if (this.shouldUseNativeSTT()) {
        // Native WebSpeech (webkitSpeechRecognition) captures microphone directly at the OS/browser level.
        // DO NOT call getUserMedia() or setup WebAudio/AudioWorklet!
        // On Android and iOS, getUserMedia takes an exclusive hardware lock on AudioRecord/mic,
        // which breaks webkitSpeechRecognition with 'audio-capture' errors.
        this.isRecording = true;
        this.isMuted = false;
        this.silenceChunksCount = 0;
        this.setMicPermissionNeeded(false);

        this.initSpeechRecognition(languageCode);
        this.startSttWatchdog();
        return;
      }

      // Fallback: Browser lacks native SpeechRecognition (e.g. Firefox), use getUserMedia for Whisper STT
      const hasLiveStream = Boolean(
        this.mediaStream &&
        this.mediaStream.getAudioTracks().some((t) => t.readyState === 'live')
      );

      if (!hasLiveStream) {
        try {
          this.mediaStream = await this.getMediaStreamWithFallback();
        } catch (streamErr) {
          const errObj = streamErr instanceof Error ? streamErr : new Error(String(streamErr));
          console.warn('[AudioRecorder] Background mic request failed (expected on mobile without prior gesture):', {
            name: errObj.name,
            message: errObj.message,
          });
          // Show "Tap to enable microphone" banner so user can grant via explicit tap
          this.setMicPermissionNeeded(true);
          this.isRecording = false;
          return;
        }
      }

      if (!this.isStarting) return;

      if (!this.mediaStream) {
        this.setMicPermissionNeeded(true);
        this.isRecording = false;
        return;
      }

      this.setMicPermissionNeeded(false);
      await this.setupAudioNodesWithStream(this.mediaStream);

      this.isRecording = true;
      this.silenceChunksCount = 0;
    } catch (err) {
      const errObj = err instanceof Error ? err : new Error(String(err));
      console.error('[AudioRecorder][START_ERROR]:', {
        name: errObj.name,
        message: errObj.message,
        isSecureContext: typeof window !== 'undefined' ? window.isSecureContext : false,
        origin: typeof window !== 'undefined' ? window.location.origin : '',
      });
      this.setMicPermissionNeeded(true);
    } finally {
      this.isStarting = false;
    }
  }

  // --- Mute / Pause ---

  public setMuted(muted: boolean): void {
    const wasUnmuted = !this.isMuted;
    this.isMuted = muted;

    if (this.mediaStream) {
      this.mediaStream.getAudioTracks().forEach((track) => {
        track.enabled = !muted;
      });
    }

    if (muted) {
      const textToDispatch = this.lastSpokenText ? this.lastSpokenText.trim() : '';

      this.clearRecordedAudio();
      this.clearSttBuffers();
      this.notifySpeechState(false);
      this.currentlySpeaking = false;

      this.abortSpeechRecognition();

      // If user was actively speaking right before muting, dispatch their accumulated prompt
      if (wasUnmuted && textToDispatch.length >= MIN_TURN_LENGTH && !this.isEchoOfAi(textToDispatch)) {
        if (this.onTurnComplete) {
          this.onTurnComplete(textToDispatch);
        }
      }
    } else {
      if (!this.isRecording) {
        if (this.onAudioData) {
          this.start(this.onAudioData, this.onInterimTranscript || undefined, this.onTurnComplete || undefined, this.lastLanguageCode);
        }
      } else {
        this.ensureSpeechRecognitionRunning();
      }
    }
  }

  public setSystemPaused(paused: boolean): void {
    this.isSystemPaused = paused;
    if (paused) {
      if (this.lastSpokenText && this.lastSpokenText.trim().length >= MIN_TURN_LENGTH) {
        this.triggerTurnComplete();
      }
      this.clearRecordedAudio();
      this.clearSttBuffers();
      this.abortSpeechRecognition();
    } else {
      this.ensureSpeechRecognitionRunning();
    }
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public getIsRecording(): boolean {
    return this.isRecording;
  }

  public clearRecordedAudio(): void {
    this.recordedChunks = [];
    this.silenceChunksCount = 0;
    this.speechChunksCount = 0;
    this.whisperTurnFloat32Chunks = [];
  }

  // --- Stop & Complete Teardown ---

  public stop(): void {
    this.isRecording = false;
    this.isStarting = false;
    this.setMicPermissionNeeded(false);
    this.isRecognitionStarting = false;
    this.isRecognitionActive = false;
    this.onAudioData = null;
    this.onInterimTranscript = null;
    this.onTurnComplete = null;

    this.stopSttWatchdog();

    if (this.restartTimeout) {
      clearTimeout(this.restartTimeout);
      this.restartTimeout = null;
    }

    if (this.aiSpeakingCooldownTimer) {
      clearTimeout(this.aiSpeakingCooldownTimer);
      this.aiSpeakingCooldownTimer = null;
    }

    this.clearSttBuffers();

    this.abortSpeechRecognition();

    if (this.audioWorkletNode) {
      try {
        this.audioWorkletNode.disconnect();
        this.audioWorkletNode.port.close();
        this.audioWorkletNode.port.onmessage = null;
      } catch {}
      this.audioWorkletNode = null;
    }

    if (this.scriptProcessorNode) {
      try {
        this.scriptProcessorNode.disconnect();
        this.scriptProcessorNode.onaudioprocess = null;
      } catch {}
      this.scriptProcessorNode = null;
    }

    if (this.mediaStreamSource) {
      try {
        this.mediaStreamSource.disconnect();
      } catch {}
      this.mediaStreamSource = null;
    }

    if (this.mediaStream) {
      try {
        this.mediaStream.getTracks().forEach((track) => track.stop());
      } catch {}
      this.mediaStream = null;
    }

    if (this.audioContext && this.audioContext.state !== 'closed') {
      try {
        this.audioContext.close().catch(() => {});
      } catch {}
      this.audioContext = null;
    }
  }

  // --- Audio Processing Utilities ---

  private downsampleBuffer(buffer: Float32Array, inputSampleRate: number, outputSampleRate: number): Float32Array {
    if (inputSampleRate === outputSampleRate) return buffer;
    const ratio = inputSampleRate / outputSampleRate;
    const newLength = Math.round(buffer.length / ratio);
    const result = new Float32Array(newLength);
    let offsetResult = 0;
    let offsetBuffer = 0;

    while (offsetResult < result.length) {
      const nextOffsetBuffer = Math.round((offsetResult + 1) * ratio);
      let MathAccum = 0;
      let count = 0;
      for (let i = offsetBuffer; i < nextOffsetBuffer && i < buffer.length; i++) {
        MathAccum += buffer[i];
        count++;
      }
      result[offsetResult] = count > 0 ? MathAccum / count : 0;
      offsetResult++;
      offsetBuffer = nextOffsetBuffer;
    }
    return result;
  }

  private floatTo16BitPCM(input: Float32Array): ArrayBuffer {
    const output = new DataView(new ArrayBuffer(input.length * 2));
    for (let i = 0; i < input.length; i++) {
      const s = Math.max(-1, Math.min(1, input[i]));
      output.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
    return output.buffer;
  }

  private encodeWAV(samples: Float32Array, sampleRate: number = 16000): Blob {
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);

    // RIFF chunk descriptor
    this.writeAsciiString(view, 0, 'RIFF');
    view.setUint32(4, 36 + samples.length * 2, true);
    this.writeAsciiString(view, 8, 'WAVE');

    // fmt sub-chunk
    this.writeAsciiString(view, 12, 'fmt ');
    view.setUint32(16, 16, true); // Subchunk1Size (16 for PCM)
    view.setUint16(20, 1, true);  // AudioFormat (1 for PCM)
    view.setUint16(22, 1, true);  // NumChannels (1 mono)
    view.setUint32(24, sampleRate, true); // SampleRate
    view.setUint32(28, sampleRate * 2, true); // ByteRate (sampleRate * numChannels * bitsPerSample/8)
    view.setUint16(32, 2, true);  // BlockAlign (numChannels * bitsPerSample/8)
    view.setUint16(34, 16, true); // BitsPerSample (16 bits)

    // data sub-chunk
    this.writeAsciiString(view, 36, 'data');
    view.setUint32(40, samples.length * 2, true);

    // Write 16-bit PCM samples
    let offset = 44;
    for (let i = 0; i < samples.length; i++, offset += 2) {
      const s = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }

    return new Blob([buffer], { type: 'audio/wav' });
  }

  private writeAsciiString(view: DataView, offset: number, string: string): void {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  }
}

export const audioRecorderService = new AudioRecorderService();
