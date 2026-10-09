import { useRef, useEffect, useState, useCallback, FormEvent } from 'react';
import { TranscriptMessage } from '../../../interfaces/classroom.interface';

export const useClassroomTranscripts = (
  isOpen: boolean,
  transcripts: TranscriptMessage[],
  onSendUserMessage?: (text: string) => void,
  onInterruptAi?: () => void,
  isLocked: boolean = false,
) => {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [inputText, setInputText] = useState('');

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [transcripts, isOpen]);

  const handleSubmitText = useCallback((e?: FormEvent) => {
    if (e) e.preventDefault();
    if (isLocked || !inputText.trim() || !onSendUserMessage) return;
    onSendUserMessage(inputText.trim());
    setInputText('');
  }, [inputText, isLocked, onSendUserMessage]);

  const handleTerminate = useCallback(() => {
    if (onInterruptAi) {
      onInterruptAi();
    }
  }, [onInterruptAi]);

  return {
    bottomRef,
    inputText,
    setInputText,
    handleSubmitText,
    handleTerminate,
  };
};
