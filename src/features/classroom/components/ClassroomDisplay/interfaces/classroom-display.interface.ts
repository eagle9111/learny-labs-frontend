import { AIState, ConnectionStatus } from '../../../interfaces/classroom.interface';
import { BoardGridItem } from '../../../interfaces/board-grid.interface';

export interface ClassroomDisplayProps {
  sessionId?: string;
  aiState?: AIState;
  status?: ConnectionStatus;
  isPaused?: boolean;
  isCompleted?: boolean;
  gridItems?: BoardGridItem[];
  activeQuestion?: string | null;
  isAiSpeaking?: boolean;
  idleWarningTime?: number | null;
  onResume?: () => void;
  onStayActive?: () => void;
  onRemoveItem?: (id: string) => void;
  onUpdateItemContent?: (id: string, content: string) => void;
  pipelineStepLabel?: string | null;
  isAiLoading?: boolean;
}

