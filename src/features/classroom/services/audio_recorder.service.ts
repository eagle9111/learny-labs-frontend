import { TutorLanguage } from '@/core/interfaces/session.interface';
import { audioPlayerService } from './audio_player.service';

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

export class AudioRecorderService {
  private mediaStream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private audioWorkletNode: AudioWorkletNode | null = null;
  private mediaStreamSource: MediaStreamAudioSourceNode | null = null;
  private speechRecognition: SpeechRecognitionInstance | null = null;
  private isRecording: boolean = false;
  private isStarting: boolean = false;
  private isMuted: boolean = false;
  private onAudioData: AudioDataCallback | null = null;
  private onInterimTranscript: InterimTranscriptCallback | null = null;
  private speechListeners: Set<SpeechStateCallback> = new Set();
  private currentlySpeaking: boolean = false;
  private recordedChunks: ArrayBuffer[] = [];

  // Voice Activity Detection (VAD) properties
  private silenceChunksCount: number = 0;
  private speechChunksCount: number = 0;
  private readonly VAD_THRESHOLD = 0.045;
  private readonly VAD_HANGOVER_CHUNKS = 8;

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

  private isAiSpeakingGuard: boolean = false;
  private aiSpeakingGuardTimeout: NodeJS.Timeout | null = null;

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

    let accumulatedFinalText = '';
    let speechSilenceTimer: NodeJS.Timeout | null = null;
    let lastSpokenText = '';

    // Subscribe to AI audio playback to prevent microphone from capturing speaker output
    audioPlayerService.subscribePlaying((isPlaying) => {
      if (isPlaying) {
        this.isAiSpeakingGuard = true;
        if (this.aiSpeakingGuardTimeout) clearTimeout(this.aiSpeakingGuardTimeout);
        if (speechSilenceTimer) clearTimeout(speechSilenceTimer);
        accumulatedFinalText = '';
        lastSpokenText = '';

        // Immediately abort active speech recognition session so Chrome flushes/discards speaker audio
        if (this.speechRecognition) {
          try {
            this.speechRecognition.abort();
          } catch (e) {
            // ignore
          }
        }
      } else {
        // Keep guard active for 800ms room reverberation grace period after AI finishes speaking
        if (this.aiSpeakingGuardTimeout) clearTimeout(this.aiSpeakingGuardTimeout);
        this.aiSpeakingGuardTimeout = setTimeout(() => {
          this.isAiSpeakingGuard = false;
          accumulatedFinalText = '';
          lastSpokenText = '';

          // Restart fresh speech recognition session after grace period
          if (this.isRecording && !this.isMuted && this.speechRecognition) {
            try {
              this.speechRecognition.start();
            } catch (e) {
              // ignore if already running
            }
          }
        }, 800);
      }
    });

    const triggerTurnComplete = () => {
      if (speechSilenceTimer) {
        clearTimeout(speechSilenceTimer);
        speechSilenceTimer = null;
      }
      const finalText = lastSpokenText.trim();
      lastSpokenText = '';
      accumulatedFinalText = '';

      if (finalText && finalText.length >= 3 && onTurnComplete && !audioPlayerService.getIsPlaying() && !this.isAiSpeakingGuard) {
        onTurnComplete(finalText);
      }
    };

    try {
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: false,
          channelCount: 1,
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
            this.audioWorkletNode.port.onmessage = (event: MessageEvent<Float32Array>) => {
              if (!this.isRecording || this.isMuted || !this.onAudioData) return;

              if (audioPlayerService.getIsPlaying() || this.isAiSpeakingGuard) {
                this.silenceChunksCount = 0;
                this.notifySpeechState(false);
                this.currentlySpeaking = false;
                hasSpokenInTurn = false;
                return;
              }

              const inputBuffer = event.data;

              let maxAmplitude = 0;
              for (let i = 0; i < inputBuffer.length; i++) {
                const abs = Math.abs(inputBuffer[i]);
                if (abs > maxAmplitude) maxAmplitude = abs;
              }

              if (maxAmplitude > this.VAD_THRESHOLD) {
                this.speechChunksCount++;
                if (this.speechChunksCount >= 3) {
                  this.notifySpeechState(true);
                  this.currentlySpeaking = true;
                  hasSpokenInTurn = true;
                }
                this.silenceChunksCount = 0;
              } else {
                this.speechChunksCount = 0;
                this.silenceChunksCount++;
                if (this.silenceChunksCount >= this.VAD_HANGOVER_CHUNKS) {
                  this.notifySpeechState(false);
                  this.currentlySpeaking = false;
                  
                  if (hasSpokenInTurn) {
                    hasSpokenInTurn = false;
                    this.silenceChunksCount = 0;
                    if (onTurnComplete && !audioPlayerService.getIsPlaying() && !this.isAiSpeakingGuard) {
                      triggerTurnComplete();
                    }
                  }
                }
              }

              if (this.silenceChunksCount < this.VAD_HANGOVER_CHUNKS) {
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
          if (audioPlayerService.getIsPlaying() || this.isMuted || this.isAiSpeakingGuard) {
            accumulatedFinalText = '';
            lastSpokenText = '';
            if (speechSilenceTimer) clearTimeout(speechSilenceTimer);
            return;
          }

          let interimTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const res = event.results[i];
            if (res.isFinal) {
              accumulatedFinalText += ' ' + res[0].transcript;
            } else {
              interimTranscript += res[0].transcript;
            }
          }

          const combinedLiveText = `${accumulatedFinalText} ${interimTranscript}`.trim();
          if (combinedLiveText.length > 0) {
            lastSpokenText = combinedLiveText;
            if (this.onInterimTranscript) {
              this.onInterimTranscript(combinedLiveText);
            }

            // Reset 2.0s silence timer after latest recognized speech chunk (allows student to pause & continue)
            if (speechSilenceTimer) clearTimeout(speechSilenceTimer);
            speechSilenceTimer = setTimeout(() => {
              triggerTurnComplete();
            }, 2000);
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
          if (this.isAiSpeakingGuard || audioPlayerService.getIsPlaying()) {
            accumulatedFinalText = '';
            lastSpokenText = '';
            return;
          }

          // Restart with a short delay if we are still active to prevent spamming
          if (this.isRecording && !this.isMuted && this.speechRecognition) {
            setTimeout(() => {
              if (this.isRecording && !this.isMuted && this.speechRecognition) {
                try {
                  this.speechRecognition.start();
                } catch (e) {
                  // ignore if already running
                }
              }
            }, 150);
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
    } catch (err) {
      console.warn('[AudioRecorder] Initialization warning:', err);
    } finally {
      this.isStarting = false;
    }
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (this.mediaStream) {
      this.mediaStream.getAudioTracks().forEach((track) => {
        track.enabled = !muted;
      });
    }
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public getIsRecording(): boolean {
    return this.isRecording;
  }

  public stop(): void {
    this.isRecording = false;
    this.isStarting = false;
    this.onAudioData = null;
    this.onInterimTranscript = null;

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
