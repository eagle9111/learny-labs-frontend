import { useState, useEffect, useRef } from 'react';
import { TranscriptMessage } from '../interfaces/classroom.interface';
import { parseBoardAndCleanText } from '../utils/board_parser';

export const useClassroomTranscripts = () => {
  const [transcripts, setTranscripts] = useState<TranscriptMessage[]>([]);
  const isAiTurnActiveRef = useRef<boolean>(false);

  return {
    transcripts,
    setTranscripts,
    isAiTurnActiveRef,
    parseBoardAndCleanText
  };
};
