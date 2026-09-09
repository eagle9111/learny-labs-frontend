import { ProjectDocument } from '@/core/interfaces/session.interface';

export enum AIState {
  SETUP = 'setup',
  IDLE = 'idle',
  LISTENING = 'listening',
  THINKING = 'thinking',
  SPEAKING = 'speaking',
}

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'completed';

export interface TranscriptMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  isInterim?: boolean;
  explanation?: string;
  messageType?: 'conversation' | 'explanation' | 'combined';
  rawText?: string;
  targetText?: string;
  displayedLength?: number;
  turnId?: string;
}

export interface ClassroomState {
  aiState: AIState;
  isMuted: boolean;
  isAiMuted: boolean;
  documents: ProjectDocument[];
  isDocsOpen: boolean;
  isTranscriptOpen: boolean;
  transcripts: TranscriptMessage[];
  status: ConnectionStatus;
  pingMs: number;
  isCompleted?: boolean;
}

export interface ClassroomScreenProps {
  sessionId: string;
}

export interface ClassroomBorderProps {
  aiState: AIState;
  status: ConnectionStatus;
  pingMs: number;
  isCompleted?: boolean;
}

export interface ClassroomControlsProps {
  isMuted: boolean;
  onMicMuteToggle: () => void;
  isAiMuted: boolean;
  onAiVoiceMuteToggle: () => void;
  onSessionEnd: () => void;
  onStudyMaterialsToggle: () => void;
  isDocsOpen: boolean;
  onTranscriptPanelToggle: () => void;
  isTranscriptOpen: boolean;
  isCompleted?: boolean;
  isMicConnecting?: boolean;
}

export interface ClassroomDisplayProps {
  sessionId?: string;
  aiState?: AIState;
  status?: ConnectionStatus;
  isPaused?: boolean;
  isCompleted?: boolean;
  activeExplanation?: { text: string; timestamp: string; type: string } | null;
  onResume?: () => void;
}
