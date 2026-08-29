import { useMemo } from 'react';
import { TranscriptMessage, AIState } from '../interfaces/classroom.interface';
import { extractActiveQuestion } from '../utils/question_extractor';

export interface UseActiveQuestionResult {
  activeQuestion: string | null;
  isAiSpeaking: boolean;
  hasActiveQuestion: boolean;
}

export const useActiveQuestion = (
  transcripts: TranscriptMessage[] = [],
  aiState: AIState = AIState.IDLE
): UseActiveQuestionResult => {
  const activeQuestion = useMemo(() => {
    // Traverse transcripts in reverse to find the latest AI turn
    for (let i = transcripts.length - 1; i >= 0; i--) {
      const msg = transcripts[i];
      if (msg.sender === 'ai' && msg.text) {
        const extracted = extractActiveQuestion(msg.targetText || msg.text);
        if (extracted) {
          return extracted;
        }
      }
    }
    return null;
  }, [transcripts]);

  const isAiSpeaking = aiState === AIState.SPEAKING;
  const hasActiveQuestion = Boolean(activeQuestion && activeQuestion.trim().length > 0);

  return {
    activeQuestion,
    isAiSpeaking,
    hasActiveQuestion,
  };
};
