import { useState, useEffect } from 'react';
import { useChalkSound } from '../hooks/useChalkSound';
import { TextFormattingService } from '@/core/services/text_formatting.service';

export const useTypewriter = (text: string) => {
  const [displayedText, setDisplayedText] = useState('');
  const { playChalkScratch } = useChalkSound();

  useEffect(() => {
    let i = 0;
    const timer = setInterval(() => {
      if (i < text.length) {
        const charsToAdd = text.length - i > 30 ? 6 : text.length - i > 10 ? 3 : 2;
        i = Math.min(i + charsToAdd, text.length);
        setDisplayedText(text.slice(0, i));
        if (i % 2 === 0) playChalkScratch();
      } else {
        clearInterval(timer);
      }
    }, 25);
    return () => clearInterval(timer);
  }, [text, playChalkScratch]);

  const isTyping = displayedText.length < text.length;
  const formattedContent = TextFormattingService.formatForBoard(displayedText, isTyping);

  return {
    displayedText,
    formattedContent,
    isTyping
  };
};
