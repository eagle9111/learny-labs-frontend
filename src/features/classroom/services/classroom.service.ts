import { ConnectionStatus, AIState, TranscriptMessage } from '../interfaces/classroom.interface';
import { BoardContentType, BoardPriority } from '../interfaces/board-grid.interface';
import { audioPlayerService } from './audio_player.service';
import { postStreamRequest, formatApiUrl } from '@/core/apis/api_helpers';
import { showAlert } from '@/core/shared/alert';
import { useTokenBudgetStore, TokenBudgetInfo } from '@/core/store/tokenBudgetStore';

export type PipelineIconType = 'context' | 'thinking' | 'tool' | 'intent' | 'complete';

export interface PipelineLogData {
  step: string;
  tool_name?: string;
  args?: Record<string, unknown>;
  intent?: Record<string, unknown>;
  label: string;
  iconType: PipelineIconType;
}

export type StatusListener = (status: ConnectionStatus, pingMs: number) => void;
export type StateListener = (aiState: AIState) => void;
export type TranscriptListener = (message: TranscriptMessage) => void;
export type AnalyzerListener = (data: { subject?: string; grade_level?: string }) => void;
export type BoardGridListener = (data: {
  action?: 'clear' | 'remove' | 'add';
  id?: string;
  content?: string;
  content_type?: BoardContentType;
  priority?: BoardPriority;
  title?: string;
  description?: string;
  width?: string;
  height?: string;
}) => void;
export type StudentIntentListener = (data: { understanding: string; state: string; insight: string }) => void;
export type PipelineLogListener = (data: PipelineLogData) => void;

interface SSEPayload {
  type: string;
  step?: string;
  sender?: string;
  text?: string;
  audioContent?: string;
  state?: string;
  message?: string;
  intent?: Record<string, unknown>;
  tool_name?: string;
  args?: Record<string, unknown>;
  [key: string]: unknown;
}

class ClassroomService {
  // Listeners
  private statusListeners: Set<StatusListener> = new Set();
  private stateListeners: Set<StateListener> = new Set();
  private transcriptListeners: Set<TranscriptListener> = new Set();
  private analyzerListeners: Set<AnalyzerListener> = new Set();
  private boardGridListeners: Set<BoardGridListener> = new Set();
  private studentIntentListeners: Set<StudentIntentListener> = new Set();
  private audioFallbackListeners: Set<(text: string) => void> = new Set();
  private pipelineLogListeners: Set<PipelineLogListener> = new Set();
  private tokenLimitListeners: Set<() => void> = new Set();
  private fairUsageListeners: Set<() => void> = new Set();
  private activeQuestionListeners: Set<(question: string) => void> = new Set();
  private latestActiveQuestion: string | null = null;

  // State Management & Atomic Request Sequencing
  private currentStatus: ConnectionStatus = 'disconnected';
  private currentPingMs: number = 0;
  private currentAIState: AIState = AIState.SETUP;
  private activeSessionId: string | null = null;
  private currentRequestId: number = 0;
  private activeAbortController: AbortController | null = null;

  // Health / Ping Timers
  private pingTimer: ReturnType<typeof setTimeout> | null = null;
  private isPingInFlight: boolean = false;
  private isDestroyed: boolean = false;

  // Stream Watchdog: 90 seconds of silence triggers timeout abort
  private readonly STREAM_INACTIVITY_TIMEOUT_MS = 90000;
  private readonly BASE_PING_INTERVAL_MS = 8000;

  // =========================================================================
  // Lifecycle & Session Initialization
  // =========================================================================

  public initializeLiveSession(sessionId: string): void {
    this.cleanup();
    this.isDestroyed = false;
    this.activeSessionId = sessionId;
    this.updateStatus('connected', this.currentPingMs || 0);
    this.notifyStateListeners(AIState.LISTENING);
    // Trigger immediate ping check and schedule continuous heartbeat
    this.scheduleNextPing(100);
  }

  // =========================================================================
  // Resilient Ping Scheduler (Adaptive Backoff, Domain & CORS Safe)
  // =========================================================================

  private scheduleNextPing(delayMs: number): void {
    if (this.isDestroyed || !this.activeSessionId) return;
    if (this.pingTimer) clearTimeout(this.pingTimer);

    this.pingTimer = setTimeout(() => {
      this.executePing();
    }, delayMs);
  }

  private async executePing(): Promise<void> {
    if (this.isDestroyed || !this.activeSessionId || this.isPingInFlight) {
      return;
    }

    this.isPingInFlight = true;
    let nextInterval = this.BASE_PING_INTERVAL_MS;

    try {
      const start = performance.now();
      const healthUrl = formatApiUrl('/health');
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      const res = await fetch(healthUrl, {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const latency = Math.max(1, Math.round(performance.now() - start));
        this.updateStatus('connected', latency);
      } else {
        nextInterval = Math.min(25000, nextInterval * 1.5);
      }
    } catch {
      nextInterval = Math.min(25000, nextInterval * 1.5);
    } finally {
      this.isPingInFlight = false;
      this.scheduleNextPing(nextInterval);
    }
  }

  // =========================================================================
  // Streaming Core: Send User Text
  // =========================================================================

  public async sendUserText(text: string): Promise<void> {
    const trimmed = text.trim().slice(0, 2000);
    if (!this.activeSessionId || !trimmed || this.isDestroyed) return;

    // Immediately stop and clear any ongoing audio playback / queued TTS from prior turns
    audioPlayerService.stopAndClear();

    // 1. Atomic request sequence increment and abort of prior stream
    const requestId = ++this.currentRequestId;
    this.abortActiveStream();

    const abortController = new AbortController();
    this.activeAbortController = abortController;

    // 2. Deterministically broadcast THINKING state and pipeline loader
    this.notifyStateListeners(AIState.THINKING);
    this.notifyPipelineLogListeners({
      step: 'thinking',
      label: 'AI Tutor is thinking...',
      iconType: 'thinking',
    });

    let receivedTurnComplete = false;
    let streamReader: ReadableStreamDefaultReader<Uint8Array> | null = null;
    let watchdogTimer: ReturnType<typeof setTimeout> | null = null;

    const resetWatchdog = () => {
      if (watchdogTimer) clearTimeout(watchdogTimer);
      watchdogTimer = setTimeout(() => {
        console.warn(`[ClassroomService] Stream watchdog timeout triggered for turn #${requestId}.`);
        abortController.abort(new Error('STREAM_TIMEOUT'));
      }, this.STREAM_INACTIVITY_TIMEOUT_MS);
    };

    try {
      resetWatchdog();

      const response = await postStreamRequest(
        `/classroom/${this.activeSessionId}/chat`,
        { message: trimmed },
        abortController.signal
      );

      if (!response.body) {
        throw new Error('Response stream body unavailable.');
      }

      streamReader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        resetWatchdog();
        const { done, value } = await streamReader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          const cleanLine = line.trim();
          if (!cleanLine.startsWith('data: ')) continue;

          const dataStr = cleanLine.substring(6).trim();
          if (!dataStr || dataStr === '[DONE]') continue;

          try {
            const data: SSEPayload = JSON.parse(dataStr);
            if (data.type === 'turn_complete') {
              receivedTurnComplete = true;
            }
            if (data.type === 'audio' && data.audioContent) {
              this.notifyStateListeners(AIState.SPEAKING);
              audioPlayerService.playBase64Audio(data.audioContent);
            }
            this.handleServerEvent(data);
          } catch (jsonErr) {
            console.warn('[ClassroomService] Non-JSON SSE chunk ignored:', dataStr, jsonErr);
          }
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error && (err.name === 'AbortError' || err.message === 'STREAM_TIMEOUT')) {
        if (err.message === 'STREAM_TIMEOUT') {
          this.emitSystemError('Connection timed out waiting for AI response. Please try again.');
        }
        return;
      }

      const status = (err as { status?: number })?.status;

      if (status === 429) {
        console.warn('[ClassroomService] Daily token limit reached (429).');
        this.notifyTokenLimitListeners();
        showAlert.error('Daily credit / study limit reached.');
        this.emitSystemError('Daily token limit reached. Session paused.');
        return;
      }

      if (status === 403) {
        const detail = (err as { detail?: string })?.detail;
        if (detail === 'FAIR_USAGE_PAUSED' || (err instanceof Error && err.message.includes('FAIR_USAGE_PAUSED'))) {
          console.warn('[ClassroomService] Fair usage review paused (403).');
          this.notifyFairUsageListeners();
          this.emitSystemError('Session temporarily paused for fair usage review.');
          return;
        }
      }

      if (status === 401) {
        showAlert.error('Session expired. Please log in again.');
        this.emitSystemError('Session expired. Please re-authenticate.');
        return;
      }

      const rawMessage = err instanceof Error ? err.message : 'AI connection interrupted.';
      console.error('[ClassroomService] Stream chat error:', err);

      const isNetworkErr = /failed to fetch|network\s*error|load failed|net::err|econnrefused/i.test(rawMessage);
      const userMessage = isNetworkErr
        ? 'Connection to AI Tutor temporarily interrupted. Please check your internet connection and try again.'
        : rawMessage;

      showAlert.error('Connection error with AI Tutor.');
      this.emitSystemError(userMessage);
    } finally {
      if (watchdogTimer) clearTimeout(watchdogTimer);

      if (streamReader) {
        try {
          await streamReader.cancel().catch(() => {});
          streamReader.releaseLock();
        } catch {
          // Reader lock released
        }
      }

      // Check request sequence to prevent state race condition
      if (this.currentRequestId === requestId) {
        this.activeAbortController = null;
        if (!receivedTurnComplete) {
          this.notifyStateListeners(AIState.LISTENING);
          this.notifyPipelineLogListeners({
            step: 'pipeline_end',
            label: 'Ready',
            iconType: 'complete',
          });
        }
      }
    }
  }

  public async sendIdlePing(): Promise<void> {
    if (!this.activeSessionId || this.isDestroyed) return;

    this.notifyStateListeners(AIState.THINKING);
    this.abortActiveStream();

    const abortController = new AbortController();
    this.activeAbortController = abortController;

    let streamReader: ReadableStreamDefaultReader<Uint8Array> | null = null;
    let receivedTurnComplete = false;

    try {
      const response = await postStreamRequest(
        `/classroom/${this.activeSessionId}/idle_ping`,
        undefined,
        abortController.signal
      );

      if (!response.body) return;

      streamReader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await streamReader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          const cleanLine = line.trim();
          if (!cleanLine.startsWith('data: ')) continue;
          const dataStr = cleanLine.substring(6).trim();
          if (!dataStr || dataStr === '[DONE]') continue;

          try {
            const data: SSEPayload = JSON.parse(dataStr);
            if (data.type === 'turn_complete') {
              receivedTurnComplete = true;
            }
            if (data.type === 'audio' && data.audioContent) {
              audioPlayerService.playBase64Audio(data.audioContent);
            }
            this.handleServerEvent(data);
          } catch {
            // Safe catch
          }
        }
      }
    } catch (err: unknown) {
      const status = (err as { status?: number })?.status;
      const detail = (err as { detail?: string })?.detail;
      if (status === 403 && (detail === 'FAIR_USAGE_PAUSED' || (err instanceof Error && err.message.includes('FAIR_USAGE_PAUSED')))) {
        console.warn('[ClassroomService] Fair usage review paused (403 from idle ping).');
        this.notifyFairUsageListeners();
      }
    } finally {
      if (streamReader) {
        try {
          await streamReader.cancel().catch(() => {});
          streamReader.releaseLock();
        } catch {
          // Safe catch
        }
      }
      this.activeAbortController = null;
      if (!receivedTurnComplete) {
        this.notifyStateListeners(AIState.LISTENING);
      }
    }
  }

  public interruptCurrentResponse(): void {
    this.abortActiveStream();
    this.notifyStateListeners(AIState.LISTENING);
    this.notifyPipelineLogListeners({
      step: 'pipeline_end',
      label: 'Interrupted',
      iconType: 'complete',
    });
  }

  private abortActiveStream(): void {
    if (this.activeAbortController) {
      try {
        this.activeAbortController.abort();
      } catch {
        // Safe catch
      }
      this.activeAbortController = null;
    }
  }

  private emitSystemError(text: string): void {
    this.notifyStateListeners(AIState.LISTENING);
    this.notifyPipelineLogListeners({
      step: 'pipeline_end',
      label: 'Error',
      iconType: 'complete',
    });

    const errMsg: TranscriptMessage = {
      id: `sys-err-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      sender: 'ai',
      text: `*[System: ${text}]*`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isInterim: false,
    };
    this.notifyTranscriptListeners(errMsg);
  }

  private handleServerEvent(data: SSEPayload): void {
    if (!data || !data.type) return;

    if (data.type === 'error') {
      const msg = data.message || 'AI service is temporarily resting due to high load. Please try again in a few minutes.';
      this.emitSystemError(msg);
      if (msg.includes('Session limit reached') || msg.includes('$0.50') || msg.toLowerCase().includes('fair usage')) {
        this.notifyFairUsageListeners();
      }
      return;
    }

    if (data.type === 'agent_pipeline_log') {
      const logData = this.mapPipelineLogEvent(data);
      if (logData) {
        this.notifyPipelineLogListeners(logData);
        if (data.step !== 'pipeline_end') {
          this.notifyStateListeners(AIState.THINKING);
        }
      }
    } else if (data.type === 'ai_state' && data.state) {
      this.notifyStateListeners(data.state as AIState);
    } else if (data.type === 'turn_complete') {
      this.notifyStateListeners(AIState.LISTENING);
      if (data.budget && typeof data.budget === 'object') {
        useTokenBudgetStore.getState().setBudgetInfo(data.budget as TokenBudgetInfo);
      } else {
        useTokenBudgetStore.getState().fetchBudget(true).catch(() => {});
      }
    } else if (data.type === 'transcript' && data.text) {
      this.notifyStateListeners(AIState.SPEAKING);
      let cleanText = data.text.replace(/<intent\b[^>]*>[\s\S]*?<\/intent>/gi, '');
      cleanText = cleanText.replace(/<[\s\u061b;،,.\-_/]*\/?[\s\u061b;،,.\-_]*(?:question|section|topic|identity|session_state|pedagogy|pipeline|mission|scope|memory|docs|time|voice|tools)\b[^>]*>/gi, '');
      const trimmedCheck = cleanText.trim();
      if (!trimmedCheck) return;
      if (
        trimmedCheck.startsWith('[SESSION_') ||
        trimmedCheck.startsWith('[SYSTEM EVENT') ||
        trimmedCheck.startsWith('[CODE NODE') ||
        trimmedCheck.startsWith('[SIMULATION') ||
        trimmedCheck.startsWith('[BOARD') ||
        trimmedCheck.startsWith('[Visual Rendered:') ||
        trimmedCheck.startsWith('[QUIZ') ||
        trimmedCheck.startsWith('[THINKING') ||
        trimmedCheck.startsWith('[THOUGHT')
      ) {
        return;
      }

      const msg: TranscriptMessage = {
        id: data.turn_id ? `${data.turn_id}` : `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        sender: data.sender === 'user' ? 'user' : 'ai',
        text: cleanText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isInterim: false,
        turnId: data.turn_id ? String(data.turn_id) : undefined,
      };
      this.notifyTranscriptListeners(msg);
    } else if (data.type === 'active_question' && data.question) {
      this.latestActiveQuestion = String(data.question);
      this.notifyActiveQuestionListeners(String(data.question));
    } else if (data.type === 'analyzer_update') {
      this.notifyAnalyzerListeners(data as unknown as { subject?: string; grade_level?: string });
    } else if (data.type === 'board_grid_update') {
      this.notifyBoardGridListeners(data as unknown as Parameters<BoardGridListener>[0]);
    } else if (data.type === 'student_intent_update') {
      this.notifyStudentIntentListeners(data as unknown as { understanding: string; state: string; insight: string });
    } else if (data.type === 'audio_fallback' && data.text) {
      this.notifyAudioFallbackListeners(data.text);
    }
  }

  private mapPipelineLogEvent(data: SSEPayload): PipelineLogData | null {
    const step = data.step as string;

    if (step === 'pipeline_start') {
      return { step, label: 'Loading context...', iconType: 'context' };
    } else if (step === 'thinking') {
      return { step, label: 'Reasoning...', iconType: 'thinking' };
    } else if (step === 'analyzing_intent') {
      return { step, intent: data.intent, label: 'Analyzing comprehension...', iconType: 'intent' };
    } else if (step === 'tool_exec') {
      const toolName = (data.tool_name as string) || '';
      const args = data.args;
      let label: string;

      if (toolName === 'manage_board_grid') {
        const action = args?.action;
        if (action === 'clear') label = 'Clearing board...';
        else if (action === 'add') label = 'Updating board...';
        else if (action === 'remove' || action === 'hide') label = 'Removing board item...';
        else label = 'Managing board...';
      } else if (toolName === 'render_simulation') {
        label = 'Building simulation...';
      } else if (toolName === 'search_web') {
        label = 'Searching web...';
      } else if (toolName === 'search_image') {
        label = 'Finding visual reference...';
      } else if (toolName === 'read_project_document') {
        label = 'Reading document...';
      } else if (toolName === 'read_board_item') {
        label = 'Reviewing board item...';
      } else {
        label = `Executing ${toolName}...`;
      }

      return { step, tool_name: toolName, args, label, iconType: 'tool' };
    } else if (step === 'pipeline_end') {
      return { step, label: 'Response complete', iconType: 'complete' };
    }

    return null;
  }

  // =========================================================================
  // Subscriptions & Teardown
  // =========================================================================

  public subscribeStatus(listener: StatusListener): () => void {
    this.statusListeners.add(listener);
    listener(this.currentStatus, this.currentPingMs);
    return () => this.statusListeners.delete(listener);
  }

  public subscribeState(listener: StateListener): () => void {
    this.stateListeners.add(listener);
    listener(this.currentAIState);
    return () => this.stateListeners.delete(listener);
  }

  public subscribeTranscript(listener: TranscriptListener): () => void {
    this.transcriptListeners.add(listener);
    return () => this.transcriptListeners.delete(listener);
  }

  public subscribeAnalyzer(listener: AnalyzerListener): () => void {
    this.analyzerListeners.add(listener);
    return () => this.analyzerListeners.delete(listener);
  }

  public subscribeBoardGrid(listener: BoardGridListener): () => void {
    this.boardGridListeners.add(listener);
    return () => this.boardGridListeners.delete(listener);
  }

  public subscribeStudentIntent(listener: StudentIntentListener): () => void {
    this.studentIntentListeners.add(listener);
    return () => this.studentIntentListeners.delete(listener);
  }

  public subscribePipelineLog(listener: PipelineLogListener): () => void {
    this.pipelineLogListeners.add(listener);
    return () => this.pipelineLogListeners.delete(listener);
  }

  public subscribeAudioFallback(listener: (text: string) => void): () => void {
    this.audioFallbackListeners.add(listener);
    return () => this.audioFallbackListeners.delete(listener);
  }

  public subscribeTokenLimit(listener: () => void): () => void {
    this.tokenLimitListeners.add(listener);
    return () => this.tokenLimitListeners.delete(listener);
  }

  public subscribeFairUsage(listener: () => void): () => void {
    this.fairUsageListeners.add(listener);
    return () => this.fairUsageListeners.delete(listener);
  }

  public subscribeActiveQuestion(listener: (question: string) => void): () => void {
    this.activeQuestionListeners.add(listener);
    if (this.latestActiveQuestion) {
      listener(this.latestActiveQuestion);
    }
    return () => this.activeQuestionListeners.delete(listener);
  }

  private updateStatus(status: ConnectionStatus, pingMs: number): void {
    this.currentStatus = status;
    this.currentPingMs = pingMs;
    this.statusListeners.forEach((fn) => fn(status, pingMs));
  }

  private notifyStateListeners(state: AIState): void {
    this.currentAIState = state;
    this.stateListeners.forEach((fn) => fn(state));
  }

  private notifyTranscriptListeners(msg: TranscriptMessage): void {
    this.transcriptListeners.forEach((fn) => fn(msg));
  }

  private notifyAnalyzerListeners(data: { subject?: string; grade_level?: string }): void {
    this.analyzerListeners.forEach((fn) => fn(data));
  }

  private notifyBoardGridListeners(data: Parameters<BoardGridListener>[0]): void {
    this.boardGridListeners.forEach((fn) => fn(data));
  }

  private notifyStudentIntentListeners(data: { understanding: string; state: string; insight: string }): void {
    this.studentIntentListeners.forEach((fn) => fn(data));
  }

  private notifyPipelineLogListeners(data: PipelineLogData): void {
    this.pipelineLogListeners.forEach((fn) => fn(data));
  }

  private notifyAudioFallbackListeners(text: string): void {
    this.audioFallbackListeners.forEach((fn) => fn(text));
  }

  private notifyTokenLimitListeners(): void {
    this.tokenLimitListeners.forEach((fn) => fn());
  }

  private notifyFairUsageListeners(): void {
    this.fairUsageListeners.forEach((fn) => fn());
  }

  private notifyActiveQuestionListeners(question: string): void {
    this.activeQuestionListeners.forEach((fn) => fn(question));
  }

  public cleanup(): void {
    this.isDestroyed = true;
    this.currentRequestId++;
    if (this.pingTimer) {
      clearTimeout(this.pingTimer);
      this.pingTimer = null;
    }
    this.abortActiveStream();
    this.activeSessionId = null;
    this.currentAIState = AIState.LISTENING;
    this.updateStatus('disconnected', 0);
  }
}

export const classroomService = new ClassroomService();
