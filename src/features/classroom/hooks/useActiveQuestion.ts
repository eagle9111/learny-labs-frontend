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

  // Compute active question from server push, or fallback to transcript extraction
  const activeQuestion = useMemo(() => {
    // If the latest message is from the user, clear the question banner
    if (transcripts.length > 0 && transcripts[transcripts.length - 1].sender === 'user') {
      return null;
    }

    // Direct AI question pushed by server for the active turn
    if (serverQuestion) {
      return serverQuestion;
    }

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
  }, [transcripts, serverQuestion]);

  const isAiSpeaking = aiState === AIState.SPEAKING;
  const hasActiveQuestion = Boolean(activeQuestion && activeQuestion.trim().length > 0);

  return {
    activeQuestion,
    isAiSpeaking,
    hasActiveQuestion,
  };
};
