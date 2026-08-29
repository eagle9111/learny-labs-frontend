import { AIState } from '../../../interfaces/classroom.interface';

export interface ActiveQuestionBannerProps {
  question: string | null;
  aiState?: AIState;
  isAiSpeaking?: boolean;
}
