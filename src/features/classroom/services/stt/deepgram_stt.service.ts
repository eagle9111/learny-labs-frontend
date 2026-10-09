import { formatApiUrl } from '@/core/apis/api_helpers';
import { SpeechLanguage, STT_CONSTANTS } from '../../interfaces/stt.interface';
import { resumeAudioContext } from '../../utils/resume-audio-context';

export type STTProgressCallback = (data: {
  remainingSeconds: number;
  progressPercent: number;
  showProgressRing: boolean;
}) => void;

export type STTInterimCallback = (interimText: string) => void;
export type STTFinalCallback = (finalText: string) => void;
export type STTSpeechActivityCallback = (isSpeaking: boolean) => void;
export type STTStreamingChangeCallback = (isStreaming: boolean) => void;

export class DeepgramSTTService {
  private mediaStream: MediaStream | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private audioContext: AudioContext | null = null;
  private analyserNode: AnalyserNode | null = null;
  private webSocket: WebSocket | null = null;

  private isStandby: boolean = false;
  private isStreaming: boolean = false;
  private isConnectingWebSocket: boolean = false;
  private pendingConnectionPromise: Promise<boolean> | null = null;
  private cancelWebSocketConnection: (() => void) | null = null;
  private nextSpeechAttemptTime = 0;
  private recoveryListenersAttached = false;
  private readonly recoverAudio = (event?: Event) => {
    if (document.visibilityState === 'hidden' || !this.audioContext || !this.isStandby) return;
    const context = this.audioContext;
    if (context.state === 'running') return;
    void resumeAudioContext(context).then(running => {
      // Only tear down if an explicit user gesture (pointerdown) attempted to resume and failed
      if (!running && event?.type === 'pointerdown' && this.audioContext === context && this.isStandby) {
        this.cleanup();
        this.onError?.('Microphone audio was interrupted. Tap the microphone to reconnect.');
      }
    });
  };
  private readonly microphoneEnded = () => {
    if (!this.isStandby) return;
    this.cleanup();
    this.onError?.('Microphone disconnected. Tap the microphone to reconnect.');
  };

  public unlockAudioContext(): Promise<boolean> {
    if (!this.audioContext || this.audioContext.state === 'closed') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return Promise.resolve(false);
      this.audioContext = new AudioCtx();
    }
    return resumeAudioContext(this.audioContext);
  }
  private isFinalizing: boolean = false;
  private isAiSpeaking: boolean = false;
  private isAiThinking: boolean = false;

  private startTime: number = 0;
  private lastSpeechTime: number = 0;
  private hasUserSpoken: boolean = false;
  private selectedLanguage: SpeechLanguage = SpeechLanguage.ENGLISH;

  private timerIntervalId: NodeJS.Timeout | null = null;
  private keepAliveIntervalId: NodeJS.Timeout | null = null;
  private lastSpeechFinalTime: number = 0;

  // Turn-scoped audio chunks queued during WebSocket connection handshake
  private turnAudioQueue: ArrayBuffer[] = [];

  // Transcripts state
  private accumulatedFinalText: string = '';
  private currentInterimText: string = '';

  // Callbacks
  private onProgress: STTProgressCallback | null = null;
  private onInterim: STTInterimCallback | null = null;
  private onFinal: STTFinalCallback | null = null;
  private onSpeechActivity: STTSpeechActivityCallback | null = null;
  private onStreamingChange: STTStreamingChangeCallback | null = null;
  private onError: ((err: string) => void) | null = null;

  private vadInterruptionEnabled: boolean = true;
  private onVadInterrupt: (() => void) | null = null;
  private vadInterruptStreak: number = 0;
  private vadStandbyStreak: number = 0;

  // Deduplication & turn cooldown tracking
  private lastFinalizedText: string = '';
  private lastFinalizedTime: number = 0;

  public getIsRecording(): boolean {
    return this.isStandby || this.isStreaming;
  }

  public getIsStreaming(): boolean {
    return this.isStreaming;
  }

  public setLanguage(lang: SpeechLanguage): void {
    this.selectedLanguage = lang;
  }

  public setVadInterruption(enabled: boolean, onInterrupt?: () => void): void {
    this.vadInterruptionEnabled = enabled;
    if (onInterrupt) {
      this.onVadInterrupt = onInterrupt;
    }
  }

  public getVadInterruptionEnabled(): boolean {
    return this.vadInterruptionEnabled;
  }

  /**
   * Updates AI tutor speaking state to prevent acoustic loopback/echo from device speakers.
   * When AI speaks, local VAD speech detection is gated and any active speech turn is stopped.
   * When AI finishes speaking, student speech detection in standby is ready for the next answer.
   */
  public setAiSpeaking(speaking: boolean): void {
    const wasSpeaking = this.isAiSpeaking;
    this.isAiSpeaking = speaking;
    this.vadInterruptStreak = 0;

    if (speaking) {
      this.accumulatedFinalText = '';
      this.currentInterimText = '';
      this.isStreaming = false;
      this.hasUserSpoken = false;
      this.stopMediaRecorder();
      this.closeWebSocket();
      this.isConnectingWebSocket = false;
      this.pendingConnectionPromise = null;

      if (this.onStreamingChange) {
        this.onStreamingChange(false);
      }
      if (this.onSpeechActivity) {
        this.onSpeechActivity(false);
      }
    } else if (wasSpeaking) {
      this.recoverAudio();
      // AI finished speaking: re-arm standby state for student's next turn
      if (!this.hasUserSpoken) {
        this.startTime = Date.now();
        this.lastSpeechTime = Date.now();
        this.lastSpeechFinalTime = 0;
        this.accumulatedFinalText = '';
        this.currentInterimText = '';
        if (this.onSpeechActivity) {
          this.onSpeechActivity(false);
        }
      }
    }
  }

  /**
   * Updates AI tutor thinking state.
   * When AI is thinking, local speech turns and VAD are completely disabled
   * to ensure no speech is captured or sent while the tutor is preparing an answer.
   */
  public setAiThinking(thinking: boolean): void {
    const wasThinking = this.isAiThinking;
    this.isAiThinking = thinking;
    this.vadStandbyStreak = 0;
    this.vadInterruptStreak = 0;
    if (thinking) {
      this.accumulatedFinalText = '';
      this.currentInterimText = '';
      if (this.onSpeechActivity) {
        this.onSpeechActivity(false);
      }
      if (this.isStreaming || this.isConnectingWebSocket) {
        this.finalizeTurn('ai_interrupt');
      }
    } else if (wasThinking && this.isStandby) {
      this.recoverAudio();
    }
  }


  /**
   * Starts Hands-Free Standby mode.
   * Keeps the microphone and VAD active locally (zero upstream WebSocket cost).
   * When speech is detected, a fresh MediaRecorder and Deepgram WebSocket are opened
   * on-demand starting cleanly at millisecond 0 with a valid container header.
   */
  public async startTurn({
    language,
    onProgress,
    onInterim,
    onFinal,
    onSpeechActivity,
    onStreamingChange,
    onError,
  }: {
    language: SpeechLanguage;
    onProgress?: STTProgressCallback;
    onInterim?: STTInterimCallback;
    onFinal?: STTFinalCallback;
    onSpeechActivity?: STTSpeechActivityCallback;
    onStreamingChange?: STTStreamingChangeCallback;
    onError?: (err: string) => void;
  }): Promise<boolean> {
    if (this.isStandby) {
      this.selectedLanguage = language;
      return true;
    }

    this.selectedLanguage = language;
    this.onProgress = onProgress || null;
    this.onInterim = onInterim || null;
    this.onFinal = onFinal || null;
    this.onSpeechActivity = onSpeechActivity || null;
    this.onStreamingChange = onStreamingChange || null;
    this.onError = onError || null;

    this.accumulatedFinalText = '';
    this.currentInterimText = '';
    this.hasUserSpoken = false;
    this.isFinalizing = false;
    this.turnAudioQueue = [];

    try {
      // 0. Defensive guard for Secure Context & MediaDevices
      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices ||
        typeof navigator.mediaDevices.getUserMedia !== 'function'
      ) {
        const isSecure = typeof window !== 'undefined' && window.isSecureContext;
        const origin = typeof window !== 'undefined' ? window.location.origin : '';
        const errMsg = !isSecure
          ? `Microphone Blocked: Insecure HTTP Context (${origin}). Mobile browsers strictly block microphone access on plain HTTP. Please test via localhost or HTTPS.`
          : 'Microphone API is not supported on this browser or device.';
        console.warn('[DeepgramSTTService] ' + errMsg);
        if (this.onError) this.onError(errMsg);
        this.cleanup();
        return false;
      }

      // Activate this context synchronously before the permission prompt loses
      // the user gesture. The legacy recorder uses a different context.
      const activated = this.unlockAudioContext();
      // 1. Acquire microphone stream once for the entire session
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1, // Mono audio
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      // 2. Setup WebAudio Analyser for VAD energy tracking
      await activated;
      // Acquiring the microphone can itself interrupt an already-primed context.
      if (this.audioContext && this.audioContext.state !== 'running') await resumeAudioContext(this.audioContext);
      if (this.audioContext?.state !== 'running') {
        throw new Error('Microphone audio could not start. Tap the microphone to try again.');
      }
      this.setupVADAnalyser(this.mediaStream);

      // 3. Mark standby active and start monitoring loop (WebSocket connects on speech)
      this.isStandby = true;
      this.nextSpeechAttemptTime = 0;
      this.isStreaming = false;
      this.isConnectingWebSocket = false;
      this.mediaStream.getAudioTracks().forEach(track => track.addEventListener('ended', this.microphoneEnded));
      document.addEventListener('visibilitychange', this.recoverAudio);
      window.addEventListener('pointerdown', this.recoverAudio);
      this.recoveryListenersAttached = true;

      this.startTurnMonitoringLoop();

      return true;
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Microphone access denied or failed.';
      console.error('[DeepgramSTTService] Failed to initialize standby audio:', err);
      if (this.onError) this.onError(errMsg);
      this.cleanup();
      return false;
    }
  }

  /**
   * Commits current active speech turn immediately (e.g. user tapped "send speech now" pill)
   * without shutting down the hardware microphone or exiting Hands-Free Standby.
   */
  public commitTurn(): void {
    if (!this.isStandby) return;
    this.finalizeTurn('silence');
  }

  /**
   * Explicitly stop the speech service (e.g. student clicks Mute button).
   * Fully closes WebSocket and shuts down hardware microphone.
   */
  public async stopTurn(shouldSendFinal: boolean = false): Promise<void> {
    if (!this.isStandby && !this.isStreaming && !this.webSocket) return;
    this.finalizeTurn(shouldSendFinal ? 'user_manual' : 'cancel');
    this.cleanup();
  }

  /**
   * Triggers an on-demand Deepgram WebSocket streaming turn upon speech detection.
   * Starts a fresh MediaRecorder and fresh WebSocket connection per turn so timestamps
   * always start at 0ms and chunk 0 provides the valid container header.
   */
  private async triggerSpeechTurn(): Promise<void> {
    if (!this.isStandby || this.isAiThinking || Date.now() < this.nextSpeechAttemptTime) {
      return;
    }

    if (this.isAiSpeaking) {
      if (!this.vadInterruptionEnabled) return;
      this.isAiSpeaking = false;
      if (this.onVadInterrupt) {
        this.onVadInterrupt();
      }
    }

    if (this.isStreaming || this.isConnectingWebSocket) {
      return;
    }

    this.hasUserSpoken = true;
    this.startTime = Date.now();
    this.lastSpeechTime = Date.now();
    this.lastSpeechFinalTime = 0;
    this.accumulatedFinalText = '';
    this.currentInterimText = '';

    // 1. Immediately start a fresh MediaRecorder so the student's initial syllables are captured at t=0ms
    if (this.mediaStream) {
      if (!this.startMediaRecorder(this.mediaStream)) return;
    }

    // 2. Open fresh WebSocket for this speech turn
    this.isConnectingWebSocket = true;
    const connection = this.connectWebSocket(this.selectedLanguage);
    this.pendingConnectionPromise = connection;
    const connected = await connection;
    // A cancelled turn must never stop a recorder or socket belonging to its successor.
    if (this.pendingConnectionPromise !== connection) return;
    this.isConnectingWebSocket = false;
    this.pendingConnectionPromise = null;

    if (connected && this.webSocket && this.webSocket.readyState === WebSocket.OPEN) {
      this.isStreaming = true;
      if (this.onStreamingChange) {
        this.onStreamingChange(true);
      }
      this.flushTurnAudioQueue();
    } else {
      this.isStreaming = false;
      this.hasUserSpoken = false;
      this.stopMediaRecorder();
      this.closeWebSocket();
      if (this.onStreamingChange) {
        this.onStreamingChange(false);
      }
      if (this.onSpeechActivity) {
        this.onSpeechActivity(false);
      }
    }
  }

  /**
   * Finalizes the current turn, dispatches final transcribed text,
   * cleanly shuts down this turn's MediaRecorder and WebSocket, and returns to standby.
   */
  private finalizeTurn(reason: 'timeout' | 'silence' | 'max_chars' | 'user_manual' | 'cancel' | 'ai_interrupt'): void {
    if (this.isFinalizing) return;
    this.isFinalizing = true;

    console.log(`[DeepgramSTTService] Finalizing turn due to: ${reason}`);

    // Combine accumulated final text with any pending interim words
    const fullText = (
      this.accumulatedFinalText +
      (this.currentInterimText ? ' ' + this.currentInterimText : '')
    )
      .replace(/\s+/g, ' ')
      .trim();

    const finalTextToSend = fullText.slice(0, STT_CONSTANTS.MAX_CHAR_LIMIT).trim();

    this.accumulatedFinalText = '';
    this.currentInterimText = '';
    this.hasUserSpoken = false;
    this.isStreaming = false;
    this.lastSpeechFinalTime = 0;
    this.isFinalizing = false;

    if (this.onStreamingChange) {
      this.onStreamingChange(false);
    }
    if (this.onSpeechActivity) {
      this.onSpeechActivity(false);
    }

    // Reset progress ring UI
    if (this.onProgress) {
      this.onProgress({
        remainingSeconds: STT_CONSTANTS.MAX_DURATION_SECONDS,
        progressPercent: 0,
        showProgressRing: false,
      });
    }

    // Deduplicate against rapid identical re-triggers (within 1.5s cooldown)
    const norm = finalTextToSend.toLowerCase().replace(/[^a-z0-9]/gi, '').trim();
    const now = Date.now();
    const isDuplicate =
      norm.length > 0 &&
      norm === this.lastFinalizedText &&
      now - this.lastFinalizedTime < 1500;

    if (isDuplicate) {
      console.warn('[DeepgramSTTService] Suppressed duplicate final transcript:', finalTextToSend);
    } else {
      if (norm.length > 0) {
        this.lastFinalizedText = norm;
        this.lastFinalizedTime = now;
      }
      // Notify final callback if not cancelled and has meaningful transcribed text
      if (reason !== 'cancel' && reason !== 'ai_interrupt' && this.onFinal && finalTextToSend.length >= 2) {
        this.onFinal(finalTextToSend);
      }
    }

    // Cleanly stop this turn's MediaRecorder and close this turn's WebSocket
    this.stopMediaRecorder();
    this.closeWebSocket();
    this.isConnectingWebSocket = false;
    this.pendingConnectionPromise = null;

    // If explicit user mute, tear down the mic entirely
    if (reason === 'user_manual') {
      this.cleanup();
    } else {
      // Silence / timeout / max_chars / cancel / ai_interrupt:
      // Standby mode stays active! Mic stream and WebAudio VAD continue running.
      // When the student speaks their next answer, triggerSpeechTurn will spin up
      // a fresh turn with t=0 timestamps and valid EBML header.
      this.startTime = Date.now();
      this.lastSpeechTime = Date.now();
      this.lastSpeechFinalTime = 0;
    }
  }

  private setupVADAnalyser(stream: MediaStream): void {
    if (!this.audioContext) {
      throw new Error('Tap the microphone to enable voice input.');
    }
    const source = this.audioContext.createMediaStreamSource(stream);
    this.analyserNode = this.audioContext.createAnalyser();
    this.analyserNode.fftSize = 256;
    this.analyserNode.smoothingTimeConstant = 0.4;
    source.connect(this.analyserNode);
  }

  private connectWebSocket(language: SpeechLanguage): Promise<boolean> {
    return new Promise((resolve) => {
      let settled = false;
      let connectionTimeout: ReturnType<typeof setTimeout> | null = null;
      const settle = (connected: boolean) => {
        if (settled) return;
        settled = true;
        if (connectionTimeout) clearTimeout(connectionTimeout);
        if (this.cancelWebSocketConnection === cancel) this.cancelWebSocketConnection = null;
        resolve(connected);
      };
      const cancel = () => settle(false);
      this.cancelWebSocketConnection = cancel;
      try {
        const rawApiUrl = formatApiUrl('/stt/ws');
        const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsBase = rawApiUrl.replace(/^https?:/, wsProtocol);
        const wsUrl = `${wsBase}?language=${encodeURIComponent(language)}`;
        const socket = new WebSocket(wsUrl);
        this.webSocket = socket;

        const disconnected = (reportError: boolean) => {
          if (this.webSocket !== socket) {
            settle(false);
            return;
          }
          this.nextSpeechAttemptTime = Date.now() + 2000;
          settle(false);
          // Return to standby and release this recorder, even after a successful handshake.
          this.finalizeTurn('cancel');
          if (reportError) {
            this.onError?.('Voice connection interrupted. Listening will retry when you speak again.');
          }
        };
        connectionTimeout = setTimeout(() => disconnected(true), 6000);
        socket.onopen = () => {
          if (this.webSocket !== socket) { settle(false); return; }
          this.startKeepAlive();
          settle(true);
        };
        socket.onmessage = (event: MessageEvent) => {
          if (this.webSocket === socket) this.handleWebSocketMessage(event.data);
        };
        socket.onerror = () => disconnected(true);
        socket.onclose = () => disconnected(true);
      } catch {
        this.nextSpeechAttemptTime = Date.now() + 2000;
        settle(false);
      }
    });
  }

  private startKeepAlive(): void {
    this.stopKeepAlive();
    this.keepAliveIntervalId = setInterval(() => {
      if (this.webSocket && this.webSocket.readyState === WebSocket.OPEN) {
        try {
          this.webSocket.send(JSON.stringify({ type: 'KeepAlive' }));
        } catch {
          // ignore
        }
      }
    }, 4000);
  }

  private stopKeepAlive(): void {
    if (this.keepAliveIntervalId) {
      clearInterval(this.keepAliveIntervalId);
      this.keepAliveIntervalId = null;
    }
  }

  private startMediaRecorder(stream: MediaStream): boolean {
    this.stopMediaRecorder();
    this.turnAudioQueue = [];

    const mimeTypes = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/ogg;codecs=opus',
      'audio/mp4',
    ];

    let selectedMimeType = '';
    for (const type of mimeTypes) {
      if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(type)) {
        selectedMimeType = type;
        break;
      }
    }

    const options: MediaRecorderOptions = selectedMimeType ? { mimeType: selectedMimeType } : {};
    try {
      this.mediaRecorder = new MediaRecorder(stream, options);

      const recorder = this.mediaRecorder;
      recorder.ondataavailable = async (e: BlobEvent) => {
        if (this.mediaRecorder !== recorder) return;
        if (!e.data || e.data.size === 0) return;
        try {
          const arrayBuffer = await e.data.arrayBuffer();

          // If AI is currently speaking, do not send audio to avoid acoustic echo feedback
          if (this.mediaRecorder !== recorder || this.isAiSpeaking || this.isAiThinking) {
            return;
          }

          if (this.webSocket && this.webSocket.readyState === WebSocket.OPEN) {
            while (this.turnAudioQueue.length > 0) {
              const queued = this.turnAudioQueue.shift();
              if (queued) this.webSocket.send(queued);
            }
            this.webSocket.send(arrayBuffer);
          } else {
            // Buffer initial audio chunks (chunk 0 has EBML container header!) during connection handshake
            this.turnAudioQueue.push(arrayBuffer);
          }
        } catch (sendErr) {
          console.warn('[DeepgramSTTService] Failed to send audio chunk:', sendErr);
        }
      };

      // 100ms timeslice for fast streaming and low latency
      this.mediaRecorder.start(100);
      return true;
    } catch (e) {
      console.error('[DeepgramSTTService] Failed to start MediaRecorder:', e);
      this.cleanup();
      this.onError?.('Microphone recording could not start. Tap the microphone to try again.');
      return false;
    }
  }

  private flushTurnAudioQueue(): void {
    if (this.webSocket && this.webSocket.readyState === WebSocket.OPEN) {
      while (this.turnAudioQueue.length > 0) {
        const chunk = this.turnAudioQueue.shift();
        if (chunk) {
          try {
            this.webSocket.send(chunk);
          } catch (e) {
            console.warn('[DeepgramSTTService] Failed to flush queued audio:', e);
          }
        }
      }
    }
  }

  private stopMediaRecorder(): void {
    if (this.mediaRecorder) this.mediaRecorder.ondataavailable = null;
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      try {
        this.mediaRecorder.stop();
      } catch {
        // ignore
      }
    }
    this.mediaRecorder = null;
    this.turnAudioQueue = [];
  }

  private handleWebSocketMessage(data: string | ArrayBuffer): void {
    if (typeof data !== 'string') return;

    try {
      const payload = JSON.parse(data);

      if (payload.type === 'Error' || payload.error) {
        const fallbackMsg = 'Voice transcription is temporarily unavailable due to high demand. Please use text input for now.';
        console.warn('[DeepgramSTTService] Upstream STT error received:', payload);
        if (this.onError) {
          this.onError(fallbackMsg);
        }
        this.nextSpeechAttemptTime = Date.now() + 2000;
        this.finalizeTurn('cancel');
        return;
      }

      if (payload.type === 'Results' && payload.channel) {
        // Drop late in-flight packets if AI is actively speaking OR if current speech turn is not streaming
        if (this.isAiSpeaking || !this.isStreaming) {
          return;
        }

        const alt = payload.channel.alternatives?.[0];
        if (!alt) return;

        const transcript = alt.transcript?.trim() || '';
        const isFinal = Boolean(payload.is_final);
        const speechFinal = Boolean(payload.speech_final);

        // Only register semantic sentence final if an actual transcript is present
        if (speechFinal && transcript) {
          this.lastSpeechFinalTime = Date.now();
        }

        if (transcript) {
          this.hasUserSpoken = true;
          this.lastSpeechTime = Date.now();
          if (this.onSpeechActivity) {
            this.onSpeechActivity(true);
          }
        }

        if (isFinal && transcript) {
          // Append finalized segment
          if (this.accumulatedFinalText) {
            this.accumulatedFinalText += ' ' + transcript;
          } else {
            this.accumulatedFinalText = transcript;
          }
          this.currentInterimText = '';

          if (this.onInterim) {
            this.onInterim(this.accumulatedFinalText);
          }

          // Check if maximum character ceiling reached
          if (this.accumulatedFinalText.length >= STT_CONSTANTS.MAX_CHAR_LIMIT) {
            this.finalizeTurn('max_chars');
            return;
          }
        } else if (!isFinal && transcript) {
          this.currentInterimText = transcript;
          const display = (this.accumulatedFinalText ? this.accumulatedFinalText + ' ' : '') + transcript;
          if (this.onInterim) {
            this.onInterim(display);
          }

          // Check max character limit on interim
          if (display.length >= STT_CONSTANTS.MAX_CHAR_LIMIT) {
            this.finalizeTurn('max_chars');
            return;
          }
        }
      }
    } catch (e) {
      console.warn('[DeepgramSTTService] Error parsing WebSocket message:', e);
    }
  }

  /**
   * Turn monitoring loop:
   * 1. Evaluates VAD energy and initiates speech turn on speech activity.
   * 2. When streaming, monitors 25s maximum limit and silence inactivity.
   */
  private startTurnMonitoringLoop(): void {
    if (this.timerIntervalId) clearInterval(this.timerIntervalId);

    const pcmData = new Uint8Array(this.analyserNode ? this.analyserNode.frequencyBinCount : 0);

    this.timerIntervalId = setInterval(() => {
      if (!this.isStandby || this.isFinalizing) {
        if (!this.isStandby && this.timerIntervalId) {
          clearInterval(this.timerIntervalId);
          this.timerIntervalId = null;
        }
        return;
      }

      const now = Date.now();

      // --- 1. VAD Audio Energy Tracking ---
      if (this.analyserNode) {
        this.analyserNode.getByteTimeDomainData(pcmData);
        let sumSquares = 0;
        for (let i = 0; i < pcmData.length; i++) {
          const norm = (pcmData[i] - 128) / 128;
          sumSquares += norm * norm;
        }
        const rms = Math.sqrt(sumSquares / pcmData.length);

        if (this.isAiThinking) {
          this.vadStandbyStreak = 0;
          this.vadInterruptStreak = 0;
          return;
        }

        // VAD Interruption Check while AI is speaking
        if (this.isAiSpeaking) {
          if (this.vadInterruptionEnabled && rms > 0.026) {
            this.vadInterruptStreak++;
            // Require 2 consecutive frames (~100ms) of elevated energy to prevent spurious acoustic clicks
            if (this.vadInterruptStreak >= 2) {
              this.vadInterruptStreak = 0;
              console.log('[DeepgramSTTService] Voice interruption triggered by VAD (rms:', rms.toFixed(3), ')');
              this.isAiSpeaking = false;
              this.hasUserSpoken = true;
              this.lastSpeechTime = now;
              if (this.onVadInterrupt) {
                this.onVadInterrupt();
              }
              if (this.onSpeechActivity) {
                this.onSpeechActivity(true);
              }
              this.triggerSpeechTurn();
            }
          } else {
            this.vadInterruptStreak = 0;
          }
          return;
        }

        // Voice energy threshold during normal standby: calibrated to 0.016 for natural speech
        if (rms > 0.016) {
          this.vadStandbyStreak++;
          if (this.vadStandbyStreak >= 1) {
            this.hasUserSpoken = true;
            this.lastSpeechTime = now;
            if (this.onSpeechActivity) {
              this.onSpeechActivity(true);
            }

            // Trigger on-demand speech turn if currently in standby
            if (!this.isStreaming && !this.isConnectingWebSocket) {
              this.triggerSpeechTurn();
            }
          }
        } else {
          this.vadStandbyStreak = 0;
        }
      }

      // --- 2. Live Streaming Turn Checks ---
      if (this.isStreaming) {
        const elapsedSeconds = (now - this.startTime) / 1000;
        const remainingSeconds = Math.max(0, STT_CONSTANTS.MAX_DURATION_SECONDS - elapsedSeconds);

        // Max Duration Check (25s)
        if (remainingSeconds <= 0) {
          if (this.onProgress) {
            this.onProgress({
              remainingSeconds: 0,
              progressPercent: 100,
              showProgressRing: true,
            });
          }
          this.finalizeTurn('timeout');
          return;
        }

        // Circular Progress Bar in the last 10 seconds
        const inProgressWindow = remainingSeconds <= STT_CONSTANTS.PROGRESS_RING_TRIGGER_SECONDS;
        let progressPercent = 0;
        if (inProgressWindow) {
          const windowElapsed = STT_CONSTANTS.PROGRESS_RING_TRIGGER_SECONDS - remainingSeconds;
          progressPercent = Math.min(100, Math.max(0, (windowElapsed / STT_CONSTANTS.PROGRESS_RING_TRIGGER_SECONDS) * 100));
        }

        if (this.onProgress) {
          this.onProgress({
            remainingSeconds: Math.ceil(remainingSeconds),
            progressPercent,
            showProgressRing: inProgressWindow,
          });
        }

        // Initial silence check: smoothly return to standby if no speech detected
        if (!this.hasUserSpoken && (now - this.startTime) >= STT_CONSTANTS.INITIAL_SILENCE_TIMEOUT_MS) {
          this.isStreaming = false;
          this.stopMediaRecorder();
          this.closeWebSocket();
          if (this.onStreamingChange) this.onStreamingChange(false);
          if (this.onSpeechActivity) this.onSpeechActivity(false);
          return;
        }

        // Dynamic silence check after speaking:
        if (this.hasUserSpoken) {
          const hasText = Boolean(this.accumulatedFinalText || this.currentInterimText);
          const silenceDuration = now - this.lastSpeechTime;

          if (hasText) {
            // If Deepgram emitted speech_final (sentence complete) AND text exists, finalize in 750ms
            const isSpeechFinalSilence =
              this.lastSpeechFinalTime > 0 &&
              now - this.lastSpeechFinalTime >= STT_CONSTANTS.SPEECH_FINAL_SILENCE_MS;

            // Inactivity silence: allow 1200ms when text has arrived
            const isInactivitySilence = silenceDuration >= STT_CONSTANTS.INACTIVITY_SILENCE_MS;

            if (isSpeechFinalSilence || isInactivitySilence) {
              this.finalizeTurn('silence');
              return;
            }
          } else {
            // Ambient noise / breath / mic static triggered VAD, but no actual speech was transcribed:
            // Prevent getting stuck on "Listening..." forever: release smoothly back to standby after 4s
            const streamingDuration = now - this.startTime;
            if (streamingDuration >= 4000 || silenceDuration >= 2500) {
              this.hasUserSpoken = false;
              this.isStreaming = false;
              this.currentInterimText = '';
              this.accumulatedFinalText = '';
              this.stopMediaRecorder();
              this.closeWebSocket();
              if (this.onSpeechActivity) this.onSpeechActivity(false);
              if (this.onStreamingChange) this.onStreamingChange(false);
            }
          }
        }
      }
    }, 50);
  }

  private closeWebSocket(): void {
    this.stopKeepAlive();
    const cancel = this.cancelWebSocketConnection;
    this.cancelWebSocketConnection = null;
    this.pendingConnectionPromise = null;
    this.isConnectingWebSocket = false;
    cancel?.();
    if (this.webSocket) {
      const ws = this.webSocket;
      this.webSocket = null;
      try {
        ws.onopen = null;
        ws.onmessage = null;
        ws.onerror = null;
        ws.onclose = null;
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'CloseStream' }));
          ws.close(1000, 'Turn completed');
        } else if (ws.readyState === WebSocket.CONNECTING) {
          ws.close();
        }
      } catch {
        // ignore
      }
    }
  }

  private cleanup(): void {
    if (this.recoveryListenersAttached) {
      document.removeEventListener('visibilitychange', this.recoverAudio);
      window.removeEventListener('pointerdown', this.recoverAudio);
      this.recoveryListenersAttached = false;
    }

    if (this.timerIntervalId) {
      clearInterval(this.timerIntervalId);
      this.timerIntervalId = null;
    }

    this.stopKeepAlive();
    this.stopMediaRecorder();
    this.closeWebSocket();
    this.lastSpeechFinalTime = 0;

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => {
        track.removeEventListener('ended', this.microphoneEnded);
        track.stop();
      });
      this.mediaStream = null;
    }

    if (this.analyserNode) {
      try {
        this.analyserNode.disconnect();
      } catch {
        // ignore
      }
      this.analyserNode = null;
    }

    if (this.audioContext && this.audioContext.state !== 'closed') {
      try {
        void this.audioContext.suspend();
      } catch {
        // ignore
      }
    }

    this.isStandby = false;
    this.isStreaming = false;
    this.isConnectingWebSocket = false;
    this.isFinalizing = false;
    this.pendingConnectionPromise = null;

    if (this.onSpeechActivity) {
      this.onSpeechActivity(false);
    }
    if (this.onStreamingChange) {
      this.onStreamingChange(false);
    }
  }
}

export const deepgramSTTService = new DeepgramSTTService();
