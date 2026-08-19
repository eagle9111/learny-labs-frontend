'use client';

import React from 'react';
import { QuizPlayerView } from '../../views/QuizPlayerView/QuizPlayerView';

export interface QuizPlayerModalProps {
  projectId: string;
  quizId: string;
  isOpen: boolean;
  onClose: () => void;
}

export const QuizPlayerModal: React.FC<QuizPlayerModalProps> = ({
  projectId,
  quizId,
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <QuizPlayerView
      projectId={projectId}
      quizId={quizId}
      onClose={onClose}
    />
  );
};
