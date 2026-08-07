import { audioPlayerService } from './audio_player.service';
import { classroomService } from './classroom.service';

export type AudioDataCallback = (pcmData: ArrayBuffer) => void;
export type SpeechStateCallback = (isSpeaking: boolean) => void;
export type InterimTranscriptCallback = (text: string) => void;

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
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

/**
 * STT Pipeline States:
 *   LISTENING  — mic open, STT active, user speech is processed
 *   SUPPRESSED — AI is playing TTS; worklet gated; STT aborted; buffers cleared
 *   COOLDOWN   — AI just stopped; grace window; STT restarted but results dropped
 */
enum SttState {
  LISTENING = 'LISTENING',
  SUPPRESSED = 'SUPPRESSED',
  COOLDOWN = 'COOLDOWN',
}

// Minimum confidence threshold to accept a Web Speech result (0–1 scale)
const MIN_CONFIDENCE = 0.0;
// Duration (ms) after AI stops speaking to keep dropping STT results (residual echo)
const COOLDOWN_DURATION_MS = 150;
// Silence timeout (ms) after last recognized speech to finalize user turn (responsive voice turn-taking)
const TURN_SILENCE_MS = 750;
// Minimum character length to accept a final turn
const MIN_TURN_LENGTH = 2;
// VAD amplitude threshold for detecting speech
const VAD_THRESHOLD = 0.045;
// VAD amplitude multiplier for barge-in detection during AI speech
const VAD_BARGEIN_MULTIPLIER = 3.0;
// Number of consecutive speech chunks needed to confirm barge-in
const VAD_BARGEIN_CHUNKS = 3;
// Number of silent chunks before declaring silence
const VAD_HANGOVER_CHUNKS = 8;

export class AudioRecorderService {
  private mediaStream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private audioWorkletNode: AudioWorkletNode | null = null;
  private mediaStreamSource: MediaStreamAudioSourceNode | null = null;
  private speechRecognition: SpeechRecognitionInstance | null = null;
  private isRecording: boolean = false;
  private isStarting: boolean = false;
  private isMuted: boolean = false;
  private isSystemPaused: boolean = false;
  private onAudioData: AudioDataCallback | null = null;
  private onInterimTranscript: InterimTranscriptCallback | null = null;
  private speechListeners: Set<SpeechStateCallback> = new Set();
  private currentlySpeaking: boolean = false;
  private recordedChunks: ArrayBuffer[] = [];

  // State machine
  private sttState: SttState = SttState.LISTENING;
  private cooldownTimer: NodeJS.Timeout | null = null;
  private suppressDebounceTimer: NodeJS.Timeout | null = null;
  private playingUnsubscribe: (() => void) | null = null;

  // VAD counters
  private silenceChunksCount: number = 0;
  private speechChunksCount: number = 0;

  // STT restart backoff
  private restartAttempts: number = 0;
  private static readonly MAX_RESTART_DELAY_MS = 600;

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

  public isSpeechSupported(): boolean {
    if (typeof window === 'undefined') return false;
    const win = window as unknown as {
      SpeechRecognition?: unknown;
      webkitSpeechRecognition?: unknown;
    };
    return !!(win.SpeechRecognition || win.webkitSpeechRecognition);
  }

  /** @deprecated No longer needed — echo suppression is handled by audio-domain gating */
  public setLastAiText(_text: string): void {
    // No-op: kept for API compatibility
  }

  // --- State Machine ---

  private transitionTo(newState: SttState): void {
    if (this.sttState === newState) return;
    const oldState = this.sttState;
    this.sttState = newState;
    console.log(`[STT] ${oldState} → ${newState}`);

    switch (newState) {
      case SttState.SUPPRESSED:
        this.setWorkletGate(true);
        this.clearSttBuffers();
        this.abortSpeechRecognition();
        this.clearCooldownTimer();
        break;

      case SttState.COOLDOWN:
        this.setWorkletGate(false);
        this.clearSttBuffers();
        this.clearCooldownTimer();
        // Restart STT but results will be dropped during cooldown
        this.restartSpeechRecognitionFresh();
        this.cooldownTimer = setTimeout(() => {
          this.cooldownTimer = null;
          if (this.sttState === SttState.COOLDOWN) {
            this.transitionTo(SttState.LISTENING);
          }
        }, COOLDOWN_DURATION_MS);
        break;

      case SttState.LISTENING:
        this.setWorkletGate(false);
        this.clearCooldownTimer();
        this.restartAttempts = 0;
        // Make sure STT is running
        this.ensureSpeechRecognitionRunning();
        break;
    }
  }

  private clearCooldownTimer(): void {
    if (this.cooldownTimer) {
      clearTimeout(this.cooldownTimer);
      this.cooldownTimer = null;
    }
  }

  // --- Worklet Gate ---

  private setWorkletGate(gated: boolean): void {
    if (this.audioWorkletNode) {
      this.audioWorkletNode.port.postMessage({ type: 'gate', value: gated });
    }
  }

  // Deduplication guard to prevent duplicate speech sends
  private lastSentText: string = '';
  private lastSentTime: number = 0;

  // --- STT Buffer Management ---

  private accumulatedFinalText: string = '';
  private lastSpokenText: string = '';
  private speechSilenceTimer: NodeJS.Timeout | null = null;

  private clearSttBuffers(): void {
    this.accumulatedFinalText = '';
    this.lastSpokenText = '';
    if (this.speechSilenceTimer) {
      clearTimeout(this.speechSilenceTimer);
      this.speechSilenceTimer = null;
    }
  }

  // --- Speech Recognition Lifecycle ---

  private abortSpeechRecognition(): void {
    if (this.speechRecognition) {
      try {
        this.speechRecognition.abort();
      } catch (e) {
        // ignore
      }
    }
  }

  private restartSpeechRecognitionFresh(): void {
    if (!this.isRecording || this.isMuted || this.isSystemPaused || !this.speechRecognition) return;
    // Abort any running session, then start clean
    this.abortSpeechRecognition();
    // Small delay to let Chrome clean up the previous session
    setTimeout(() => {
      this.ensureSpeechRecognitionRunning();
    }, 50);
  }

  public ensureSpeechRecognitionRunning(): void {
    if (!this.isRecording || this.isMuted || this.isSystemPaused || !this.speechRecognition) return;
    try {
      this.speechRecognition.start();
      this.restartAttempts = 0;
    } catch (e) {
      // Already started or busy, ignore
    }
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

    const triggerTurnComplete = () => {
      if (this.speechSilenceTimer) {
        clearTimeout(this.speechSilenceTimer);
        this.speechSilenceTimer = null;
      }
      const finalText = this.lastSpokenText.trim();
      this.lastSpokenText = '';
      this.accumulatedFinalText = '';

      // Immediately abort recognition to prevent trailing duplicate events from browser buffer
      this.abortSpeechRecognition();

      const now = Date.now();
      const isDuplicate = finalText === this.lastSentText && (now - this.lastSentTime < 1200);

      if (finalText && finalText.length >= MIN_TURN_LENGTH && !isDuplicate && onTurnComplete) {
        this.lastSentText = finalText;
        this.lastSentTime = now;
        onTurnComplete(finalText);
      }

      // Re-arm recognition cleanly for next user turn if still in listening state
      setTimeout(() => {
        if (this.isRecording && !this.isMuted && !this.isSystemPaused && this.sttState === SttState.LISTENING) {
          this.ensureSpeechRecognitionRunning();
        }
      }, 60);
    };

    // Subscribe to AI audio playback to drive state transitions
    this.playingUnsubscribe = audioPlayerService.subscribePlaying((isPlaying) => {
      if (this.suppressDebounceTimer) {
        clearTimeout(this.suppressDebounceTimer);
        this.suppressDebounceTimer = null;
      }

      if (isPlaying) {
        this.transitionTo(SttState.SUPPRESSED);
      } else if (this.sttState === SttState.SUPPRESSED) {
        // Fast transition to COOLDOWN (100ms) so user can respond immediately after AI finishes
        this.suppressDebounceTimer = setTimeout(() => {
          this.suppressDebounceTimer = null;
          if (this.sttState === SttState.SUPPRESSED && !audioPlayerService.getIsPlaying()) {
            this.transitionTo(SttState.COOLDOWN);
          }
        }, 100);
      }
    });

    try {
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
          sampleRate: { ideal: 16000 },
          sampleSize: { ideal: 16 },
        },
      }).catch((micErr) => {
        console.warn('[AudioRecorder] Microphone access not available or denied:', micErr);
        return null;
      });

      if (!this.isStarting) return;

      if (this.mediaStream) {
        const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.audioContext = new AudioContextClass();

        // Load the worklet
        await this.audioContext.audioWorklet.addModule('/worklets/recorder.worklet.js').catch((e) => {
          console.warn('[AudioRecorder] Worklet module load failed:', e);
        });

        if (this.isStarting && this.audioContext && this.audioContext.state !== 'closed') {
          this.mediaStreamSource = this.audioContext.createMediaStreamSource(this.mediaStream);
          try {
            this.audioWorkletNode = new AudioWorkletNode(this.audioContext, 'recorder-worklet');
          } catch (e) {
            console.warn('[AudioRecorder] Could not create AudioWorkletNode:', e);
          }

          let hasSpokenInTurn = false;

          if (this.audioWorkletNode) {
            // The worklet sends { samples: Float32Array, gated: boolean }.
            // We always receive real audio so barge-in VAD works even during AI speech.
            this.audioWorkletNode.port.onmessage = (event: MessageEvent<{ samples: Float32Array; gated: boolean }>) => {
              if (!this.isRecording || this.isMuted || this.isSystemPaused || !this.onAudioData) return;

              const { samples: inputBuffer, gated: isGated } = event.data;

              let maxAmplitude = 0;
              for (let i = 0; i < inputBuffer.length; i++) {
                const abs = Math.abs(inputBuffer[i]);
                if (abs > maxAmplitude) maxAmplitude = abs;
              }

              // During AI speech (SUPPRESSED), use a much higher threshold for barge-in only
              const isAiActive = this.sttState === SttState.SUPPRESSED;
              const currentThreshold = isAiActive
                ? VAD_THRESHOLD * VAD_BARGEIN_MULTIPLIER
                : VAD_THRESHOLD;

              if (maxAmplitude > currentThreshold) {
                this.speechChunksCount++;
                const requiredChunks = isAiActive ? VAD_BARGEIN_CHUNKS : 2;

                if (this.speechChunksCount >= requiredChunks) {
                  if (isAiActive) {
                    console.log('[AudioRecorder] User Barge-in detected! Interrupting AI.');
                    audioPlayerService.stopAndClear();
                    classroomService.interruptCurrentResponse();
                    // Skip cooldown — user is actively speaking, go straight to LISTENING
                    this.transitionTo(SttState.LISTENING);
                  }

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
                  }
                }
              }

              // Only forward PCM to the network / recording when not gated (AI not speaking)
              if (!isGated && this.silenceChunksCount < VAD_HANGOVER_CHUNKS) {
                const downsampled = this.downsampleBuffer(inputBuffer, this.audioContext?.sampleRate || 44100, 16000);
                const pcm16Buffer = this.floatTo16BitPCM(downsampled);
                this.recordedChunks.push(pcm16Buffer);
                this.onAudioData(pcm16Buffer);
              }
            };

            this.mediaStreamSource.connect(this.audioWorkletNode);
          }
        }
      }

      // Initialize Web Speech Recognition
      const win = window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionInstance;
        webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
      };
      const SpeechRecognitionClass = win.SpeechRecognition || win.webkitSpeechRecognition;

      if (SpeechRecognitionClass) {
        this.speechRecognition = new SpeechRecognitionClass();
        this.speechRecognition.continuous = true;
        this.speechRecognition.interimResults = true;
        this.speechRecognition.lang = languageCode;

        this.speechRecognition.onresult = (event: SpeechRecognitionEvent) => {
          // Gate: drop all results when not in LISTENING state
          if (this.sttState !== SttState.LISTENING) {
            this.clearSttBuffers();
            return;
          }

          // Also drop if muted or paused
          if (this.isMuted || this.isSystemPaused) {
            this.clearSttBuffers();
            return;
          }

          let interimTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const res = event.results[i];
            const transcript = res[0]?.transcript || '';
            if (!transcript.trim()) continue;

            if (res.isFinal) {
              const currentTrimmed = this.accumulatedFinalText.trim();
              const toAdd = transcript.trim();
              // Prevent duplicate phrase repetition within the same accumulation
              if (!currentTrimmed.endsWith(toAdd)) {
                this.accumulatedFinalText = (this.accumulatedFinalText ? `${this.accumulatedFinalText} ${toAdd}` : toAdd).trim();
              }
            } else {
              interimTranscript = (interimTranscript ? `${interimTranscript} ${transcript.trim()}` : transcript.trim()).trim();
            }
          }

          const combinedLiveText = `${this.accumulatedFinalText} ${interimTranscript}`.trim();

          if (combinedLiveText.length > 0) {
            this.lastSpokenText = combinedLiveText;
            if (this.onInterimTranscript) {
              this.onInterimTranscript(combinedLiveText);
            }

            // Reset silence timer with optimized responsive timeout
            if (this.speechSilenceTimer) clearTimeout(this.speechSilenceTimer);
            this.speechSilenceTimer = setTimeout(() => {
              triggerTurnComplete();
            }, TURN_SILENCE_MS);
          }
        };

        this.speechRecognition.onerror = (e: SpeechRecognitionErrorEvent) => {
          if (e.error === 'no-speech' || e.error === 'aborted') return;
          console.warn('[WebSpeech] Speech recognition error:', e.error);

          if (e.error === 'not-allowed') {
            console.error('[WebSpeech] Permission to use microphone was blocked.');
            this.stop();
          }
        };

        this.speechRecognition.onend = () => {
          // Always attempt restart if we're recording and not paused/muted
          if (this.isRecording && !this.isMuted && !this.isSystemPaused && this.speechRecognition) {
            // During SUPPRESSED state, don't restart (we'll restart on cooldown/listening transition)
            if (this.sttState === SttState.SUPPRESSED) return;

            // Exponential backoff: 150ms → 300ms → 600ms (capped)
            const delay = Math.min(150 * Math.pow(2, this.restartAttempts), AudioRecorderService.MAX_RESTART_DELAY_MS);
            this.restartAttempts++;

            setTimeout(() => {
              this.ensureSpeechRecognitionRunning();
            }, delay);
          }
        };

        try {
          this.speechRecognition.start();
        } catch (e) {
          console.warn('[WebSpeech] Could not start speech recognition:', e);
        }
      } else {
        console.info('[WebSpeech] Speech Recognition not supported natively in this browser. Using text input mode.');
      }

      this.isRecording = true;
      this.silenceChunksCount = 0;
      this.sttState = SttState.LISTENING;
    } catch (err) {
      console.warn('[AudioRecorder] Initialization warning:', err);
    } finally {
      this.isStarting = false;
    }
  }

  // --- Mute / Pause ---

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (this.mediaStream) {
      this.mediaStream.getAudioTracks().forEach((track) => {
        track.enabled = !muted;
      });
    }
    if (muted) {
      this.clearSttBuffers();
      this.abortSpeechRecognition();
    } else {
      this.ensureSpeechRecognitionRunning();
    }
  }

  public setSystemPaused(paused: boolean): void {
    this.isSystemPaused = paused;
    if (paused) {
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

  // --- Stop & Cleanup ---

  public stop(): void {
    this.isRecording = false;
    this.isStarting = false;
    this.onAudioData = null;
    this.onInterimTranscript = null;
    this.sttState = SttState.LISTENING;
    this.clearCooldownTimer();
    if (this.suppressDebounceTimer) {
      clearTimeout(this.suppressDebounceTimer);
      this.suppressDebounceTimer = null;
    }
    this.clearSttBuffers();

    if (this.playingUnsubscribe) {
      this.playingUnsubscribe();
      this.playingUnsubscribe = null;
    }

    if (this.speechRecognition) {
      try {
        this.speechRecognition.stop();
      } catch (e) {
        // ignore
      }
      this.speechRecognition = null;
    }

    if (this.audioWorkletNode) {
      this.audioWorkletNode.disconnect();
      this.audioWorkletNode.port.close();
      this.audioWorkletNode.port.onmessage = null;
      this.audioWorkletNode = null;
    }

    if (this.mediaStreamSource) {
      this.mediaStreamSource.disconnect();
      this.mediaStreamSource = null;
    }

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }

    if (this.audioContext && this.audioContext.state !== 'closed') {
      this.audioContext.close().catch(() => {});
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
    const buffer = new ArrayBuffer(input.length * 2);
    const view = new DataView(buffer);
    for (let i = 0; i < input.length; i++) {
      const s = Math.max(-1, Math.min(1, input[i]));
      view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
    return buffer;
  }

  public getWavBlob(): Blob | null {
    if (this.recordedChunks.length === 0) return null;

    let totalLength = 0;
    for (const chunk of this.recordedChunks) {
      totalLength += chunk.byteLength;
    }

    const mergedBuffer = new Uint8Array(totalLength);
    let offset = 0;
    for (const chunk of this.recordedChunks) {
      mergedBuffer.set(new Uint8Array(chunk), offset);
      offset += chunk.byteLength;
    }

    const header = this.writeWavHeader(totalLength, 16000);
    return new Blob([header, mergedBuffer], { type: 'audio/wav' });
  }

  public clearRecordedAudio(): void {
    this.recordedChunks = [];
  }

  private writeWavHeader(dataLength: number, sampleRate: number): ArrayBuffer {
    const buffer = new ArrayBuffer(44);
    const view = new DataView(buffer);

    const writeString = (offset: number, str: string) => {
      for (let i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    };

    writeString(0, 'RIFF');
    view.setUint32(4, 36 + dataLength, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(36, 'data');
    view.setUint32(40, dataLength, true);

    return buffer;
  }
}

export const audioRecorderService = new AudioRecorderService();
