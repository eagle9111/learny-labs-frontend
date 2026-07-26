import { AIState, ConnectionStatus } from '../../../interfaces/classroom.interface';
import { BoardGridItem } from '../../../interfaces/board-grid.interface';

export interface ClassroomDisplayProps {
  sessionId?: string;
  aiState?: AIState;
  status?: ConnectionStatus;
  isPaused?: boolean;
  isCompleted?: boolean;
  activeExplanation?: { text: string; timestamp: string; type?: 'explanation' | 'conversation' } | null;
  gridItems?: BoardGridItem[];
  onResume?: () => void;
}
