import { ConnectionStatus, AIState, TranscriptMessage } from '../interfaces/classroom.interface';
import { BoardContentType, BoardPriority } from '../interfaces/board-grid.interface';
import { audioPlayerService } from './audio_player.service';
import { postStreamRequest, formatApiUrl } from '@/core/apis/api_helpers';
import { showAlert } from '@/core/shared/alert';

type StatusListener = (status: ConnectionStatus, pingMs: number) => void;
type StateListener = (aiState: AIState) => void;
type TranscriptListener = (message: TranscriptMessage) => void;
type AnalyzerListener = (data: { subject?: string; grade_level?: string }) => void;
export type BoardGridListener = (data: { action?: 'clear' | 'remove' | 'add'; id?: string; content?: string; content_type?: BoardContentType; priority?: BoardPriority; title?: string; description?: string; width?: string; height?: string; }) => void;
export type StudentIntentListener = (data: { understanding: string; state: string; insight: string }) => void;
export type PipelineLogData = {
  step: string;
  tool_name?: string;
  args?: any;
  intent?: any;
  label: string;
  iconType: 'context' | 'thinking' | 'tool' | 'intent' | 'complete';
};

export type PipelineLogListener = (data: PipelineLogData) => void;

class ClassroomService {
  private statusListeners: Set<StatusListener> = new Set();
  private stateListeners: Set<StateListener> = new Set();
  private transcriptListeners: Set<TranscriptListener> = new Set();
  private analyzerListeners: Set<AnalyzerListener> = new Set();
  private boardGridListeners: Set<BoardGridListener> = new Set();
  private studentIntentListeners: Set<StudentIntentListener> = new Set();
  private audioFallbackListeners: Set<(text: string) => void> = new Set();
  private pipelineLogListeners: Set<PipelineLogListener> = new Set();

  public subscribePipelineLog(listener: PipelineLogListener): () => void {
    this.pipelineLogListeners.add(listener);
    return () => this.pipelineLogListeners.delete(listener);
  }

  private notifyPipelineLogListeners(data: PipelineLogData): void {
    this.pipelineLogListeners.forEach(l => l(data));
  }

  public subscribeAudioFallback(listener: (text: string) => void): () => void {
    this.audioFallbackListeners.add(listener);
    return () => this.audioFallbackListeners.delete(listener);
  }

  private notifyAudioFallbackListeners(text: string): void {
    this.audioFallbackListeners.forEach(l => l(text));
  }

  private notifyStatusListeners(status: ConnectionStatus, pingMs?: number): void {
    this.statusListeners.forEach((l) => l(status, pingMs || 0));
  }

  private currentStatus: ConnectionStatus = 'disconnected';
  private currentPingMs: number = 0;
  private activeSessionId: string | null = null;
  private abortController: AbortController | null = null;
  private pingInterval: NodeJS.Timeout | null = null;

  public initializeLiveSession(sessionId: string): void {
    this.cleanup();
    this.activeSessionId = sessionId;
    this.updateStatus('connected', this.currentPingMs || 0);
    this.notifyStateListeners(AIState.LISTENING);
    this.startPingMeasurement();
  }

  private startPingMeasurement(): void {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
    }
    const checkPing = async () => {
      if (!this.activeSessionId) return;
      try {
        const start = performance.now();
        const healthUrl = formatApiUrl('/health');
        const res = await fetch(healthUrl, { method: 'GET', cache: 'no-store' });
        if (res.ok) {
          const latency = Math.max(1, Math.round(performance.now() - start));
          this.updateStatus('connected', latency);
        }
      } catch {
        // Keep current status on background ping error
      }
    };
    this.pingInterval = setInterval(checkPing, 5000);
    setTimeout(checkPing, 500);
  }

  public async sendUserText(text: string): Promise<void> {
    if (!this.activeSessionId || !text.trim()) return;

    // Immediately trigger thinking state and loader
    this.notifyStateListeners(AIState.THINKING);
    this.notifyPipelineLogListeners({
      step: 'thinking',
      label: 'AI Tutor is thinking...',
      iconType: 'thinking'
    });

    // Abort any ongoing stream request first
    if (this.abortController) {
      this.abortController.abort();
    }
    this.abortController = new AbortController();

    let receivedTurnComplete = false;

    try {
      const response = await postStreamRequest(
        `/classroom/${this.activeSessionId}/chat`,
        { message: text.trim() },
        this.abortController.signal
      );

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Response body reader is unavailable');
      }

      const decoder = new TextDecoder();
      let buffer = '';
      let fullResponseText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const cleanLine = line.trim();
          if (cleanLine.startsWith('data: ')) {
            const dataStr = cleanLine.substring(6);
            try {
              const data = JSON.parse(dataStr);
              if (data.type === 'turn_complete') {
                receivedTurnComplete = true;
              }
              if (data.type === 'transcript' && data.sender === 'ai' && data.text) {
                fullResponseText += data.text + ' ';
              } else if (data.type === 'audio' && data.audioContent) {
                this.notifyStateListeners(AIState.SPEAKING);
                audioPlayerService.playBase64Audio(data.audioContent);
              }
              this.handleServerEvent(data);
            } catch (err) {
              console.warn('[ClassroomService] Failed to parse SSE line:', dataStr, err);
            }
          }
        }
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        console.log('[ClassroomService] Chat request aborted.');
        return;
      }
      if (err.status === 429) {
        console.warn('[ClassroomService] Daily token budget reached (HTTP 429).');
        return;
      }
      console.error('[ClassroomService] Stream chat error:', err);
      const errMsg: TranscriptMessage = {
        id: `${Date.now()}-${Math.random()}`,
        sender: 'ai',
        text: `*[System: ${err.message || 'AI service is temporarily resting due to high load. Please try again in a few minutes.'}]*`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isInterim: false
      };
      this.notifyTranscriptListeners(errMsg);
    } finally {
      this.abortController = null;
      // Safety: if no turn_complete was received (server crash, connection drop), reset AI state
      if (!receivedTurnComplete) {
        console.warn('[ClassroomService] Stream ended without turn_complete — resetting AI state to LISTENING.');
        this.notifyStateListeners(AIState.LISTENING);
      }
    }
  }

  public async sendIdlePing(): Promise<void> {
    if (!this.activeSessionId) return;

    this.notifyStateListeners(AIState.THINKING);

    if (this.abortController) {
      this.abortController.abort();
    }
    this.abortController = new AbortController();

    let receivedTurnComplete = false;

    try {
      const response = await postStreamRequest(
        `/classroom/${this.activeSessionId}/idle_ping`,
        undefined,
        this.abortController.signal
      );

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Response body reader is unavailable');
      }

      this.notifyStateListeners(AIState.SPEAKING);

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const cleanLine = line.trim();
          if (cleanLine.startsWith('data: ')) {
            const dataStr = cleanLine.substring(6);
            try {
              const data = JSON.parse(dataStr);
              if (data.type === 'turn_complete') {
                receivedTurnComplete = true;
              }
              if (data.type === 'audio' && data.audioContent) {
                audioPlayerService.playBase64Audio(data.audioContent);
              }
              this.handleServerEvent(data);
            } catch (err) {
              console.warn('Failed to parse SSE line JSON:', dataStr, err);
            }
          }
        }
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        console.log('[ClassroomService] Idle ping request aborted.');
      } else {
        console.error('[ClassroomService] Stream chat error during ping:', err);
      }
    } finally {
      this.abortController = null;
      // Safety: always reset to LISTENING after idle ping completes
      if (!receivedTurnComplete) {
        this.notifyStateListeners(AIState.LISTENING);
      }
    }
  }

  public interruptCurrentResponse(): void {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
      console.log('[ClassroomService] Current AI response interrupted.');
      this.notifyStateListeners(AIState.LISTENING);
    }
  }

  private handleServerEvent(data: any): void {
    if (!data || !data.type) return;

    if (data.type === 'error') {
      console.error('[ClassroomService] Received error event:', data.message);
      this.notifyStateListeners(AIState.LISTENING);
      const errMsg: TranscriptMessage = {
        id: `${Date.now()}-${Math.random()}`,
        sender: 'ai',
        text: `*[System: ${data.message || 'AI service is temporarily resting due to high load. Please try again in a few minutes.'}]*`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isInterim: false
      };
      this.notifyTranscriptListeners(errMsg);
      return;
    }

    if (data.type === 'agent_pipeline_log') {
      const logData = this.mapPipelineLogEvent(data);
      if (logData) {
        this.notifyPipelineLogListeners(logData);
        // Pipeline events (except end) indicate AI is thinking
        if (data.step !== 'pipeline_end') {
          this.notifyStateListeners(AIState.THINKING);
        }
      }
    } else if (data.type === 'ai_state' && data.state) {
      this.notifyStateListeners(data.state as AIState);
    } else if (data.type === 'turn_complete') {
      this.notifyStateListeners(AIState.LISTENING);
    } else if (data.type === 'transcript' && data.text) {
      this.notifyStateListeners(AIState.SPEAKING);
      const cleanText = data.text.replace(/<intent\b[^>]*>[\s\S]*?<\/intent>/gi, '').trim();
      if (!cleanText) return;
      if (
        cleanText.startsWith('[SESSION_') ||
        cleanText.startsWith('[SYSTEM EVENT') ||
        cleanText.startsWith('[SIMULATION CREATED]') ||
        cleanText.startsWith('[BOARD ADD]') ||
        cleanText.startsWith('[BOARD RESTORE]') ||
        cleanText.startsWith('[Visual Rendered:')
      ) return;

      const msg: TranscriptMessage = {
        id: `${Date.now()}-${Math.random()}`,
        sender: data.sender === 'user' ? 'user' : 'ai',
        text: cleanText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isInterim: false
      };
      this.notifyTranscriptListeners(msg);
    } else if (data.type === 'analyzer_update') {
      this.notifyAnalyzerListeners(data);
    } else if (data.type === 'board_grid_update') {
      this.notifyBoardGridListeners(data);
    } else if (data.type === 'student_intent_update') {
      this.notifyStudentIntentListeners(data);
    } else if (data.type === 'audio_fallback' && data.text) {
      this.notifyAudioFallbackListeners(data.text);
    }
  }

  private mapPipelineLogEvent(data: any): PipelineLogData | null {
    const step = data.step as string;

    if (step === 'pipeline_start') {
      return { step, label: 'Loading context...', iconType: 'context' };
    } else if (step === 'thinking') {
      return { step, label: 'Reasoning...', iconType: 'thinking' };
    } else if (step === 'analyzing_intent') {
      return { step, intent: data.intent, label: 'Analyzing comprehension...', iconType: 'intent' };
    } else if (step === 'tool_exec') {
      const toolName = data.tool_name as string;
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


  public sendAudioChunk(buffer: ArrayBuffer): void {
    // Legacy support, stubbed for pure text/whisper pipeline integration in next task
  }

  public sendTurnComplete(): void {
    // Legacy support, stubbed for pure text/whisper pipeline integration in next task
  }

  public subscribeStatus(listener: StatusListener): () => void {
    this.statusListeners.add(listener);
    listener(this.currentStatus, this.currentPingMs);
    return () => {
      this.statusListeners.delete(listener);
    };
  }

  public subscribeState(listener: StateListener): () => void {
    this.stateListeners.add(listener);
    return () => {
      this.stateListeners.delete(listener);
    };
  }

  public subscribeTranscript(listener: TranscriptListener): () => void {
    this.transcriptListeners.add(listener);
    return () => {
      this.transcriptListeners.delete(listener);
    };
  }

  public subscribeAnalyzer(listener: AnalyzerListener): () => void {
    this.analyzerListeners.add(listener);
    return () => {
      this.analyzerListeners.delete(listener);
    };
  }

  public subscribeBoardGrid(listener: BoardGridListener): () => void {
    this.boardGridListeners.add(listener);
    return () => {
      this.boardGridListeners.delete(listener);
    };
  }

  public subscribeStudentIntent(listener: StudentIntentListener): () => void {
    this.studentIntentListeners.add(listener);
    return () => {
      this.studentIntentListeners.delete(listener);
    };
  }

  private updateStatus(status: ConnectionStatus, pingMs: number): void {
    this.currentStatus = status;
    this.currentPingMs = pingMs;
    this.statusListeners.forEach((fn) => fn(status, pingMs));
  }

  private notifyStateListeners(state: AIState): void {
    this.stateListeners.forEach((fn) => fn(state));
  }

  private notifyTranscriptListeners(msg: TranscriptMessage): void {
    this.transcriptListeners.forEach((fn) => fn(msg));
  }

  private notifyAnalyzerListeners(data: { subject?: string; grade_level?: string }): void {
    this.analyzerListeners.forEach((fn) => fn(data));
  }

  private notifyBoardGridListeners(data: { action?: 'clear' | 'remove' | 'add'; id?: string; content?: string; content_type?: BoardContentType; priority?: BoardPriority; title?: string; description?: string }): void {
    this.boardGridListeners.forEach((fn) => fn(data));
  }

  private tokenLimitListeners: Set<() => void> = new Set();

  public subscribeTokenLimit(listener: () => void): () => void {
    this.tokenLimitListeners.add(listener);
    return () => {
      this.tokenLimitListeners.delete(listener);
    };
  }

  private notifyTokenLimitListeners(): void {
    this.tokenLimitListeners.forEach((fn) => fn());
  }

  private notifyStudentIntentListeners(data: { understanding: string; state: string; insight: string }): void {
    this.studentIntentListeners.forEach((fn) => fn(data));
  }

  public cleanup(): void {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    this.activeSessionId = null;
    this.updateStatus('disconnected', 0);
  }
}

export const classroomService = new ClassroomService();
