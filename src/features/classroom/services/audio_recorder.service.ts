import { audioPlayerService } from './audio_player.service';
import { whisperSTTService } from './stt/whisper_stt.service';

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

// Silence timeout (ms) after last recognized speech to finalize user turn.
// Very generous — allows natural breathing pauses and thinking mid-sentence.
const TURN_SILENCE_MS = 3500;
// Minimum character length to accept a final turn
const MIN_TURN_LENGTH = 2;
// VAD amplitude threshold for detecting speech (lowered to catch quiet talkers)
const VAD_THRESHOLD = 0.015;
// Number of silent chunks before declaring silence.
// At ~4096 samples / 44100 Hz ≈ 93ms per chunk, 30 chunks ≈ 2.8s hangover.
const VAD_HANGOVER_CHUNKS = 30;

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
  // Guard against double-fire of triggerTurnComplete
  private isTurnFinalizing: boolean = false;

  // STT Buffer Management & Echo Cancellation
  private accumulatedFinalText: string = '';
  private lastSpokenText: string = '';
  private speechSilenceTimer: NodeJS.Timeout | null = null;
  private restartTimeout: NodeJS.Timeout | null = null;
  private lastFinalizedResultIndex: number = -1;
  private isAiSpeaking: boolean = false;
  private recentAiSpokenTexts: string[] = [];
  private aiSpeakingCooldownTimer: NodeJS.Timeout | null = null;
  // Carryover buffer: preserves accumulated speech text when the browser auto-restarts recognition
  private webSpeechCarryoverText: string = '';
  // Flag to prevent finalizing turn while Whisper is actively processing
  private isWhisperProcessing: boolean = false;

  public setAiSpeaking(isSpeaking: boolean): void {
    if (this.aiSpeakingCooldownTimer) {
      clearTimeout(this.aiSpeakingCooldownTimer);
      this.aiSpeakingCooldownTimer = null;
    }

    if (isSpeaking) {
      this.isAiSpeaking = true;
      this.clearSttBuffers();
      if (this.onInterimTranscript) {
        this.onInterimTranscript('');
      }
    } else {
      this.clearSttBuffers();
      if (this.onInterimTranscript) {
        this.onInterimTranscript('');
      }
      this.isAiSpeaking = false;
      this.ensureSpeechRecognitionRunning();
    }
  }

  public recordAiSpokenText(text: string): void {
    if (!text || !text.trim()) return;
    const clean = text.toLowerCase().replace(/[^\w\s]/g, ' ').trim();
    if (clean.length > 0) {
      this.recentAiSpokenTexts.push(clean);
      if (this.recentAiSpokenTexts.length > 15) {
        this.recentAiSpokenTexts.shift();
      }
    }
  }

  public setLastAiText(text: string): void {
    this.recordAiSpokenText(text);
  }

  constructor() {
    if (typeof window !== 'undefined') {
      const unlockAudioAndStt = () => {
        // ONLY act if the user is inside an active classroom session
        if (!this.isRecording) return;

        if (this.audioContext && this.audioContext.state === 'suspended') {
          this.audioContext.resume().catch(() => {});
        }
        if (this.isRecording && !this.isMuted && !this.isSystemPaused) {
          this.ensureSpeechRecognitionRunning();
        }
      };
      window.addEventListener('pointerdown', unlockAudioAndStt, { passive: true });
      window.addEventListener('click', unlockAudioAndStt, { passive: true });
      window.addEventListener('touchstart', unlockAudioAndStt, { passive: true });
      window.addEventListener('keydown', unlockAudioAndStt, { passive: true });
    }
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

  public isSpeechSupported(): boolean {
    if (typeof window === 'undefined') return false;
    if (whisperSTTService.isReady()) return true;
    const win = window as unknown as {
      SpeechRecognition?: unknown;
      webkitSpeechRecognition?: unknown;
    };
    return !!(win.SpeechRecognition || win.webkitSpeechRecognition);
  }


  // --- Worklet Gate ---

  private setWorkletGate(gated: boolean): void {
    if (this.audioWorkletNode) {
      this.audioWorkletNode.port.postMessage({ type: 'gate', value: gated });
    }
  }

  // --- STT Buffer Management ---

  private clearSttBuffers(): void {
    this.accumulatedFinalText = '';
    this.lastSpokenText = '';
    this.lastFinalizedResultIndex = -1;
    this.whisperTurnFloat32Chunks = [];
    this.isTurnFinalizing = false;
    this.webSpeechCarryoverText = '';
    if (this.speechSilenceTimer) {
      clearTimeout(this.speechSilenceTimer);
      this.speechSilenceTimer = null;
    }
  }

  private async processWhisperSpeechTurn(): Promise<void> {
    if (!whisperSTTService.isReady() || this.whisperTurnFloat32Chunks.length === 0 || this.isAiSpeaking) {
      this.whisperTurnFloat32Chunks = [];
      return;
    }

    const chunks = this.whisperTurnFloat32Chunks;
    this.whisperTurnFloat32Chunks = [];

    let totalLength = 0;
    for (const c of chunks) totalLength += c.length;
    // Ignore micro-bursts under ~0.3s (4800 samples at 16kHz)
    if (totalLength < 4800) return;

    const merged = new Float32Array(totalLength);
    let offset = 0;
    for (const c of chunks) {
      merged.set(c, offset);
      offset += c.length;
    }

    this.isWhisperProcessing = true;
    try {
      const text = await whisperSTTService.transcribe(merged, this.lastLanguageCode);
      const cleaned = text.trim();
      if (cleaned.length >= MIN_TURN_LENGTH && !this.isAiSpeaking) {
        // Only use Whisper result if it's LONGER than what Web Speech API already captured.
        // Whisper enhances; it never replaces a more complete transcript.
        if (cleaned.length > this.lastSpokenText.length) {
          this.lastSpokenText = cleaned;
          if (this.onInterimTranscript) {
            this.onInterimTranscript(cleaned);
          }
        }
        // Do NOT call triggerTurnComplete() here.
        // Let the silence timer (TURN_SILENCE_MS) handle finalization so the user
        // has time to resume speaking without their sentence being split.
      }
    } catch (err) {
      console.warn('[AudioRecorder] Whisper transcription warning:', err);
    } finally {
      this.isWhisperProcessing = false;
    }
  }

  private triggerTurnComplete(): void {
    // Guard against premature cutoff!
    // If Web Speech API goes deaf (due to a restart during a breath), its timer will
    // expire while the user is STILL speaking. VAD is our source of truth.
    if (this.currentlySpeaking || this.isWhisperProcessing) {
      // User is still speaking (or in VAD hangover), or Whisper is transcribing.
      // Defer finalization!
      if (this.speechSilenceTimer) clearTimeout(this.speechSilenceTimer);
      this.speechSilenceTimer = setTimeout(() => {
        this.triggerTurnComplete();
      }, 1000); // Check again in 1 second
      return;
    }

    // Guard against re-entrant or double-fire calls
    if (this.isTurnFinalizing) return;
    this.isTurnFinalizing = true;

    if (this.speechSilenceTimer) {
      clearTimeout(this.speechSilenceTimer);
      this.speechSilenceTimer = null;
    }
    const finalText = this.lastSpokenText.trim();
    this.lastSpokenText = '';
    this.accumulatedFinalText = '';
    this.webSpeechCarryoverText = '';

    if (this.isAiSpeaking) {
      this.isTurnFinalizing = false;
      return;
    }

    const now = Date.now();
    const isDuplicate = finalText === this.lastSentText && (now - this.lastSentTime < 1200);

    if (finalText && finalText.length >= MIN_TURN_LENGTH && !isDuplicate && this.onTurnComplete) {
      console.log(`%c[STT-DEBUG] >>> SENDING FINAL TEXT: "${finalText}" (${finalText.length} chars)`, 'color: green; font-weight: bold; font-size: 14px');
      this.lastSentText = finalText;
      this.lastSentTime = now;

      // Clear interim transcript on turn completion
      if (this.onInterimTranscript) {
        this.onInterimTranscript('');
      }

      // Re-initialize a clean speech recognition instance for the next turn
      this.initSpeechRecognition(this.lastLanguageCode);

      this.onTurnComplete(finalText);
    } else {
      console.log(`%c[STT-DEBUG] triggerTurnComplete SKIPPED (text="${finalText}", len=${finalText.length}, isDuplicate=${isDuplicate}, hasCallback=${!!this.onTurnComplete})`, 'color: gray');
    }

    this.isTurnFinalizing = false;
  }

  // --- Speech Recognition Lifecycle ---

  public ensureSpeechRecognitionRunning(): void {
    if (!this.isRecording || this.isMuted || this.isSystemPaused) return;
    this.initSpeechRecognition(this.lastLanguageCode);
  }

  private initSpeechRecognition(languageCode: string = 'en-US'): void {
    if (!this.isRecording || this.isMuted || this.isSystemPaused) return;

    if (this.speechRecognition) {
      try {
        this.speechRecognition.onresult = null;
        this.speechRecognition.onerror = null;
        this.speechRecognition.onend = null;
        this.speechRecognition.abort();
      } catch {
        // ignore
      }
      this.speechRecognition = null;
    }

    this.lastFinalizedResultIndex = -1;

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRecognitionClass = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRecognitionClass) {
      console.info('[WebSpeech] Speech Recognition not supported natively in this browser.');
      return;
    }

    try {
      const recognition = new SpeechRecognitionClass();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = languageCode;

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        if (!this.isRecording || this.isMuted || this.isSystemPaused || this.isAiSpeaking) {
          this.clearSttBuffers();
          return;
        }

        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = 0; i < event.results.length; i++) {
          const res = event.results[i];
          const transcript = res[0]?.transcript || '';
          if (!transcript.trim()) continue;

          if (res.isFinal) {
            finalTranscript = `${finalTranscript} ${transcript.trim()}`.trim();
          } else {
            interimTranscript = `${interimTranscript} ${transcript.trim()}`.trim();
          }
        }

        const currentSessionText = `${finalTranscript} ${interimTranscript}`.trim();

        // Prepend any text carried over from previous recognition sessions.
        const fullText = this.webSpeechCarryoverText
          ? `${this.webSpeechCarryoverText} ${currentSessionText}`.trim()
          : currentSessionText;

        if (fullText.length > 0) {
          this.lastSpokenText = fullText;

          if (this.onInterimTranscript) {
            this.onInterimTranscript(this.lastSpokenText);
          }

          if (this.speechSilenceTimer) clearTimeout(this.speechSilenceTimer);
          this.speechSilenceTimer = setTimeout(() => {
            this.triggerTurnComplete();
          }, TURN_SILENCE_MS);
        }
      };

      recognition.onerror = (e: SpeechRecognitionErrorEvent) => {
        if (e.error === 'no-speech' || e.error === 'aborted') return;
        console.warn('[WebSpeech] Speech recognition error:', e.error);
      };

      recognition.onend = () => {
        // Preserve accumulated text so it survives across browser-initiated restarts.
        if (this.lastSpokenText.trim()) {
          this.webSpeechCarryoverText = this.lastSpokenText.trim();
        }

        // Automatically restart speech recognition as long as session is active
        if (this.isRecording && !this.isMuted && !this.isSystemPaused) {
          if (this.restartTimeout) clearTimeout(this.restartTimeout);
          this.restartTimeout = setTimeout(() => {
            this.restartTimeout = null;
            if (this.isRecording && !this.isMuted && !this.isSystemPaused) {
              this.initSpeechRecognition(this.lastLanguageCode);
            }
          }, 50);
        }
      };

      this.speechRecognition = recognition;
      recognition.start();
    } catch (err) {
      console.warn('[WebSpeech] Could not start speech recognition:', err);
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
    if (onTurnComplete) this.onTurnComplete = onTurnComplete;
    this.lastLanguageCode = languageCode;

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

        // 1. Register worklet via inline Blob URL to guarantee module is always present without network requests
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
    if (!input || !input.length) return true;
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

        if (this.isStarting && this.audioContext && this.audioContext.state !== 'closed') {
          this.mediaStreamSource = this.audioContext.createMediaStreamSource(this.mediaStream);
          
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

            // Speech detection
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
                  if (whisperSTTService.isReady()) {
                    this.processWhisperSpeechTurn();
                  }
                }
              }
            }

            // Forward PCM to the network / recording when not gated
            if (!isGated && this.silenceChunksCount < VAD_HANGOVER_CHUNKS) {
              const downsampled = this.downsampleBuffer(inputBuffer, this.audioContext?.sampleRate || 44100, 16000);
              if (whisperSTTService.isReady() && (hasSpokenInTurn || this.currentlySpeaking)) {
                this.whisperTurnFloat32Chunks.push(downsampled);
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
          } else if (this.audioContext.createScriptProcessor) {
            const scriptNode = this.audioContext.createScriptProcessor(4096, 1, 1);
            scriptNode.onaudioprocess = (e) => {
              const channelData = e.inputBuffer.getChannelData(0);
              handleAudioSamples(new Float32Array(channelData), false);
            };
            this.mediaStreamSource.connect(scriptNode);
            scriptNode.connect(this.audioContext.destination);
          }
        }
      }

      this.isRecording = true;
      this.silenceChunksCount = 0;

      // Start Web Speech Recognition
      this.initSpeechRecognition(languageCode);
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
      if (this.speechRecognition) {
        try {
          this.speechRecognition.abort();
        } catch {}
      }
    } else {
      if (!this.isRecording || !this.mediaStream || !this.speechRecognition) {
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
      this.clearRecordedAudio();
      this.clearSttBuffers();
      if (this.speechRecognition) {
        try {
          this.speechRecognition.abort();
        } catch {}
      }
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

  // --- Stop & Complete Teardown (Leaves zero background connections outside classroom) ---

  public stop(): void {
    this.isRecording = false;
    this.isStarting = false;
    this.onAudioData = null;
    this.onInterimTranscript = null;
    this.onTurnComplete = null;

    if (this.restartTimeout) {
      clearTimeout(this.restartTimeout);
      this.restartTimeout = null;
    }

    this.clearSttBuffers();

    if (this.speechRecognition) {
      try {
        this.speechRecognition.onresult = null;
        this.speechRecognition.onerror = null;
        this.speechRecognition.onend = null;
        this.speechRecognition.abort();
        this.speechRecognition.stop();
      } catch {
        // ignore
      }
      this.speechRecognition = null;
    }

    if (this.audioWorkletNode) {
      try {
        this.audioWorkletNode.disconnect();
        this.audioWorkletNode.port.close();
        this.audioWorkletNode.port.onmessage = null;
      } catch {}
      this.audioWorkletNode = null;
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

