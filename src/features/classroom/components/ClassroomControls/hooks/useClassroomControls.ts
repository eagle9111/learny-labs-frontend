import { useState, useCallback, FormEvent } from 'react';

export const useClassroomControls = (
  isMuted: boolean, 
  isAiMuted: boolean,
  isSpeechSupported: boolean = true,
  onSendUserMessage?: (text: string) => void
) => {
  const [inputText, setInputText] = useState('');

  const handleSubmitText = useCallback((e?: FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || !onSendUserMessage) return;
    onSendUserMessage(trimmed);
    setInputText('');
  }, [inputText, onSendUserMessage]);

  const micTooltipText = !isSpeechSupported
    ? 'Speech STT not supported in Firefox (Use text input)'
    : isMuted
    ? 'Unmute Mic'
    : 'Mute Mic';

  const aiVoiceTooltipText = isAiMuted ? 'Unmute AI' : 'Mute AI Voice';

  return {
    inputText,
    setInputText,
    handleSubmitText,
    micTooltipText,
    aiVoiceTooltipText,
    isSpeechSupported
  };
};

