import { useState, useCallback, useRef, FormEvent, TouchEvent } from 'react';

export const useClassroomControls = (
  isMuted: boolean, 
  isAiMuted: boolean,
  isSpeechSupported: boolean = true,
  onSendUserMessage?: (text: string) => void,
  isMicConnecting: boolean = false,
  isSpeechStreaming: boolean = false,
  isInputLocked: boolean = false,
  isCompleted: boolean = false,
  isAiLoading: boolean = false,
  pipelineStepLabel?: string | null,
) => {
  const [inputText, setInputText] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const barTouchStartYRef = useRef<number | null>(null);
  const sheetTouchStartYRef = useRef<number | null>(null);
  const isSwipingRef = useRef<boolean>(false);

  const handleSubmitText = useCallback((e?: FormEvent) => {
    if (e) e.preventDefault();
    if (isInputLocked || isAiLoading || isCompleted) return;
    const trimmed = inputText.trim();
    if (!trimmed || !onSendUserMessage) return;
    onSendUserMessage(trimmed);
    setInputText('');
  }, [inputText, isInputLocked, isAiLoading, isCompleted, onSendUserMessage]);

  const toggleMobileMenu = useCallback(() => {
    setIsMobileMenuOpen((prev) => !prev);
  }, []);

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  const openMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(true);
  }, []);

  const handleGridAction = useCallback((action?: () => void) => {
    if (action) action();
    setIsMobileMenuOpen(false);
  }, []);

  // Quick bar touch swipe handlers (Swipe UP to open)
  const handleQuickBarTouchStart = useCallback((e: TouchEvent<HTMLDivElement>) => {
    // If touch target is a button or interactive child, never capture it as a swipe gesture
    const target = e.target as HTMLElement | null;
    if (target && target.closest('button, [role="button"], a, input')) {
      barTouchStartYRef.current = null;
      isSwipingRef.current = false;
      return;
    }
    barTouchStartYRef.current = e.touches[0].clientY;
    isSwipingRef.current = false;
  }, []);

  const handleQuickBarTouchMove = useCallback((e: TouchEvent<HTMLDivElement>) => {
    if (barTouchStartYRef.current === null || isSwipingRef.current) return;
    const currentY = e.touches[0].clientY;
    const deltaY = barTouchStartYRef.current - currentY; // positive delta means swipe up
    if (deltaY > 20) {
      isSwipingRef.current = true;
      setIsMobileMenuOpen(true);
    }
  }, []);

  const handleQuickBarTouchEnd = useCallback((e: TouchEvent<HTMLDivElement>) => {
    if (barTouchStartYRef.current !== null && !isSwipingRef.current) {
      const endY = e.changedTouches[0].clientY;
      const deltaY = barTouchStartYRef.current - endY;
      if (deltaY > 20) {
        setIsMobileMenuOpen(true);
      }
    }
    barTouchStartYRef.current = null;
    isSwipingRef.current = false;
  }, []);

  // Grid sheet touch swipe handlers (Swipe DOWN to close)
  const handleSheetTouchStart = useCallback((e: TouchEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target && target.closest('button, [role="button"], a, input')) {
      sheetTouchStartYRef.current = null;
      isSwipingRef.current = false;
      return;
    }
    sheetTouchStartYRef.current = e.touches[0].clientY;
    isSwipingRef.current = false;
  }, []);

  const handleSheetTouchMove = useCallback((e: TouchEvent<HTMLDivElement>) => {
    if (sheetTouchStartYRef.current === null || isSwipingRef.current) return;
    const currentY = e.touches[0].clientY;
    const deltaY = currentY - sheetTouchStartYRef.current; // positive delta means swipe down
    if (deltaY > 30) {
      isSwipingRef.current = true;
      setIsMobileMenuOpen(false);
    }
  }, []);

  const handleSheetTouchEnd = useCallback((e: TouchEvent<HTMLDivElement>) => {
    if (sheetTouchStartYRef.current !== null && !isSwipingRef.current) {
      const endY = e.changedTouches[0].clientY;
      const deltaY = endY - sheetTouchStartYRef.current;
      if (deltaY > 30) {
        setIsMobileMenuOpen(false);
      }
    }
    sheetTouchStartYRef.current = null;
    isSwipingRef.current = false;
  }, []);

  const micTooltipText = isCompleted
    ? 'Session is completed'
    : isAiLoading
    ? (pipelineStepLabel || 'Tutor is thinking...')
    : isInputLocked
    ? (pipelineStepLabel || 'Tutor is responding (locked)')
    : isMicConnecting
    ? 'Connecting mic...'
    : !isSpeechSupported
    ? 'Speech STT not supported in Firefox (Use text input)'
    : isSpeechStreaming
    ? 'Streaming speech... (Click to mute)'
    : !isMuted
    ? 'Listening in standby: Speak anytime (Click to mute)'
    : 'Unmute Mic';

  const aiVoiceTooltipText = isAiMuted ? 'Unmute AI' : 'Mute AI Voice';

  return {
    inputText,
    setInputText,
    handleSubmitText,
    micTooltipText,
    aiVoiceTooltipText,
    isSpeechSupported,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    toggleMobileMenu,
    closeMobileMenu,
    openMobileMenu,
    handleGridAction,
    handleQuickBarTouchStart,
    handleQuickBarTouchMove,
    handleQuickBarTouchEnd,
    handleSheetTouchStart,
    handleSheetTouchMove,
    handleSheetTouchEnd
  };
};



