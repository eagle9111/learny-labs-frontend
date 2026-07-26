import { useState, useEffect, useRef } from 'react';
import { TranscriptMessage } from '../interfaces/classroom.interface';
import { parseBoardAndCleanText } from '../utils/board_parser';

export const useClassroomTranscripts = () => {
  const [transcripts, setTranscripts] = useState<TranscriptMessage[]>([]);
  const [activeExplanation, setActiveExplanation] = useState<{
    text: string;
    timestamp: string;
    type?: 'explanation' | 'conversation';
  } | null>(null);
  
  const isAiTurnActiveRef = useRef<boolean>(false);

  // Audio-Synced AI Transcript Pacing Loop (Reveals text in lockstep with speech audio rate)
  useEffect(() => {
    const timer = setInterval(() => {
      setTranscripts((prev) => {
        if (prev.length === 0) return prev;
        const last = prev[prev.length - 1];

        if (last.sender === 'ai' && last.targetText && last.text !== last.targetText) {
          const target = last.targetText;
          const current = last.text || '';

          if (current.length < target.length) {
            const diff = target.length - current.length;
            // Reveal characters matching natural speaking rate (~15-20 chars/sec)
            const charsToAdd = diff > 80 ? 4 : diff > 30 ? 2 : 1;
            const nextText = target.slice(0, current.length + charsToAdd);

            const updated = [...prev];
            updated[updated.length - 1] = {
              ...last,
              text: nextText
            };
            return updated;
          }
        }

        return prev;
      });
    }, 40);

    return () => clearInterval(timer);
  }, []);

  return {
    transcripts,
    setTranscripts,
    activeExplanation,
    setActiveExplanation,
    isAiTurnActiveRef,
    parseBoardAndCleanText
  };
};
