import { AIState, ConnectionStatus } from '../../../interfaces/classroom.interface';

export interface ClassroomBorderProps {
  aiState: AIState;
  status?: ConnectionStatus;
  pingMs?: number;
  sessionName?: string;
  gradeLevel?: string;
  activeQuestion?: string | null;
  isAiSpeaking?: boolean;
  timeConsumedSeconds?: number;
  maxTimeMinutes?: number;
  isPaused?: boolean;
}

