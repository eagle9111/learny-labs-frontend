import { useState, useCallback } from 'react';

export const QUIZ_PREVIEW_DATA = {
  question: 'Which part of a cell produces most of its energy?',
  options: [
    { letter: 'A', text: 'Mitochondria' },
    { letter: 'B', text: 'Cell wall' },
    { letter: 'C', text: 'Nucleus' },
  ],
};

export function useQuizPreview() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(0);

  const handleSelectOption = useCallback((index: number) => {
    setSelectedIndex(index);
  }, []);

  return {
    question: QUIZ_PREVIEW_DATA.question,
    options: QUIZ_PREVIEW_DATA.options,
    selectedIndex,
    handleSelectOption,
  };
}
