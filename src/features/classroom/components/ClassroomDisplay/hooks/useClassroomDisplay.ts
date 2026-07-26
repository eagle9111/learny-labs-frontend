import { AIState } from '../../../interfaces/classroom.interface';

export const useClassroomDisplay = (aiState: AIState = AIState.LISTENING) => {
  return {
    isSpeaking: aiState === AIState.SPEAKING,
  };
};
