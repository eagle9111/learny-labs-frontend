import { useRef, useEffect } from 'react';
import { TranscriptMessage } from '../../../interfaces/classroom.interface';

export const useClassroomTranscripts = (isOpen: boolean, transcripts: TranscriptMessage[]) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [transcripts, isOpen]);

  return {
    bottomRef,
  };
};
