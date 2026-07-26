import { ConnectionStatus, AIState, TranscriptMessage } from '../interfaces/classroom.interface';
import { BoardContentType, BoardPriority } from '../interfaces/board-grid.interface';
import { audioPlayerService } from './audio_player.service';

type StatusListener = (status: ConnectionStatus, pingMs: number) => void;
type StateListener = (aiState: AIState) => void;
type TranscriptListener = (message: TranscriptMessage) => void;
type AnalyzerListener = (data: { subject?: string; grade_level?: string; learning_objectives?: string }) => void;
export type BoardGridListener = (data: { content: string; content_type?: BoardContentType; priority?: BoardPriority; title?: string; description?: string }) => void;
export type StudentIntentListener = (data: { understanding: string; state: string; insight: string }) => void;

class ClassroomService {
  private statusListeners: Set<StatusListener> = new Set();
  private stateListeners: Set<StateListener> = new Set();
  private transcriptListeners: Set<TranscriptListener> = new Set();
  private analyzerListeners: Set<AnalyzerListener> = new Set();
  private boardGridListeners: Set<BoardGridListener> = new Set();
  private studentIntentListeners: Set<StudentIntentListener> = new Set();
  private currentStatus: ConnectionStatus = 'disconnected';
  private currentPingMs: number = 0;
  private activeSessionId: string | null = null;
  private abortController: AbortController | null = null;

  public initializeLiveSession(sessionId: string): void {
    this.cleanup();
    this.activeSessionId = sessionId;
    this.updateStatus('connected', 0);
    this.notifyStateListeners(AIState.LISTENING);
  }

  public async sendUserText(text: string): Promise<void> {
    if (!this.activeSessionId || !text.trim()) return;

    this.notifyStateListeners(AIState.THINKING);

    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';
    
    // Abort any ongoing stream request first
    if (this.abortController) {
      this.abortController.abort();
    }
    this.abortController = new AbortController();

    try {
      const response = await fetch(`${apiBase}/classroom/${this.activeSessionId}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: text.trim() }),
        signal: this.abortController.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP stream request failed with status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Response body reader is unavailable');
      }

      this.notifyStateListeners(AIState.SPEAKING);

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
              if (data.type === 'transcript' && data.sender === 'ai' && data.text) {
                fullResponseText += data.text + ' ';
              } else if (data.type === 'turn_complete') {
                if (fullResponseText.trim()) {
                  audioPlayerService.speak(fullResponseText.trim());
                }
              }
              this.handleServerEvent(data);
            } catch (err) {
              console.warn('Failed to parse SSE line JSON:', dataStr, err);
            }
          }
        }
      }

      // Final fallback to speak response text if turn_complete was not sent
      if (fullResponseText.trim() && !audioPlayerService.getIsPlaying()) {
        audioPlayerService.speak(fullResponseText.trim());
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        console.log('[ClassroomService] Chat request aborted.');
      } else {
        console.error('[ClassroomService] Stream chat error:', err);
        this.updateStatus('disconnected', 0);
      }
    } finally {
      this.abortController = null;
    }
  }

  private handleServerEvent(data: any): void {
    if (data.type === 'error') {
      console.error('[ClassroomService] Received error event:', data.message);
      return;
    }

    if (data.type === 'ai_state' && data.state) {
      this.notifyStateListeners(data.state as AIState);
    } else if (data.type === 'turn_complete') {
      this.notifyStateListeners(AIState.LISTENING);
    } else if (data.type === 'transcript' && data.text) {
      const msg: TranscriptMessage = {
        id: `${Date.now()}-${Math.random()}`,
        sender: data.sender === 'user' ? 'user' : 'ai',
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isInterim: false
      };
      this.notifyTranscriptListeners(msg);
    } else if (data.type === 'analyzer_update') {
      this.notifyAnalyzerListeners(data);
    } else if (data.type === 'board_grid_update' && data.content) {
      this.notifyBoardGridListeners(data);
    } else if (data.type === 'student_intent_update') {
      this.notifyStudentIntentListeners(data);
    }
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

  private notifyAnalyzerListeners(data: { subject?: string; grade_level?: string; learning_objectives?: string }): void {
    this.analyzerListeners.forEach((fn) => fn(data));
  }

  private notifyBoardGridListeners(data: { content: string; content_type?: BoardContentType; priority?: BoardPriority }): void {
    this.boardGridListeners.forEach((fn) => fn(data));
  }

  private notifyStudentIntentListeners(data: { understanding: string; state: string; insight: string }): void {
    this.studentIntentListeners.forEach((fn) => fn(data));
  }

  public cleanup(): void {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    this.activeSessionId = null;
    this.updateStatus('disconnected', 0);
  }
}

export const classroomService = new ClassroomService();
