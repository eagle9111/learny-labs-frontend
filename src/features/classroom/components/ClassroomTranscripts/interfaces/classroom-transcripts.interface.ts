import { TranscriptMessage, AIState } from '../../../interfaces/classroom.interface';

export interface ClassroomTranscriptsProps {
  isOpen: boolean;
  onTranscriptTurnOff: () => void;
  onClearTranscripts?: () => void;
  transcripts: TranscriptMessage[];
  onSendUserMessage?: (text: string) => void;
  isCompleted?: boolean;
  aiState?: AIState;
  pipelineStepLabel?: string | null;
}
