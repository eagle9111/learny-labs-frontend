import { useState, useEffect, useMemo } from 'react';
import { TranscriptMessage, AIState } from '../interfaces/classroom.interface';
import { extractActiveQuestion } from '../utils/question_extractor';
import { classroomService } from '../services/classroom.service';

export interface UseActiveQuestionResult {
  activeQuestion: string | null;
  isAiSpeaking: boolean;
  hasActiveQuestion: boolean;
}

export const useActiveQuestion = (
  transcripts: TranscriptMessage[] = [],
  aiState: AIState = AIState.IDLE
): UseActiveQuestionResult => {
  const [serverQuestion, setServerQuestion] = useState<string | null>(null);

  // Subscribe to direct active_question SSE events pushed by AI agent
  useEffect(() => {
    const unsubscribe = classroomService.subscribeActiveQuestion((q: string) => {
      const cleaned = extractActiveQuestion(q);
      if (cleaned) {
        setServerQuestion(cleaned);
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Compute active question from direct server push, or latest AI turn
  const activeQuestion = useMemo(() => {
    // If the latest message is from the user, clear the question banner
    if (transcripts.length > 0 && transcripts[transcripts.length - 1].sender === 'user') {
      return null;
    }

    // Direct AI question / topic pushed by server for the active turn
    if (serverQuestion) {
      return serverQuestion;
    }

    // Fallback strictly to the most recent AI message if it contains an explicit question/topic
    if (transcripts.length > 0) {
      const lastMsg = transcripts[transcripts.length - 1];
      if (lastMsg.sender === 'ai' && (lastMsg.targetText || lastMsg.text)) {
        return extractActiveQuestion(lastMsg.targetText || lastMsg.text);
      }
    }
    return null;
  }, [transcripts, serverQuestion]);

  const isAiSpeaking = aiState === AIState.SPEAKING;
  const hasActiveQuestion = Boolean(activeQuestion && activeQuestion.trim().length > 0);

  return {
    activeQuestion,
    isAiSpeaking,
    hasActiveQuestion,
  };
};
