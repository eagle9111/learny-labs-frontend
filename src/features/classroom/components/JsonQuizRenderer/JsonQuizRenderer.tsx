import React, { useState } from 'react';
import { classroomService } from '../../services/classroom.service';
import { audioPlayerService } from '../../services/audio_player.service';
import styles from './JsonQuizRenderer.module.css';

interface QuizData {
  question: string;
  options: string[];
  correct_index: number;
  explanation?: string;
}

interface JsonQuizRendererProps {
  jsonString: string;
}

export const JsonQuizRenderer: React.FC<JsonQuizRendererProps> = ({ jsonString }) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState<boolean>(false);

  let quiz: QuizData | null = null;
  try {
    quiz = JSON.parse(jsonString);
  } catch (e) {
    return <div className={styles.quizContainer}>Invalid Quiz Format</div>;
  }

  if (!quiz || !Array.isArray(quiz.options) || quiz.options.length === 0) {
    return <div className={styles.quizContainer}>No Options Provided</div>;
  }

  const handleSelectOption = (index: number) => {
    if (submitted || !quiz) return;
    setSelectedIndex(index);
    setSubmitted(true);

    // Immediately stop currently playing TTS audio and discard queued chunks
    audioPlayerService.stopAndClear();
    classroomService.interruptCurrentResponse();

    const selectedText = quiz.options[index] || `Option ${String.fromCharCode(65 + index)}`;
    const isCorrect = index === quiz.correct_index;
    
    const message = isCorrect
      ? `[QUIZ RESPONSE: I selected Option ${String.fromCharCode(65 + index)} ("${selectedText}") and got it RIGHT! Briefly validate my choice in 1 sentence and proceed to the next analysis step within our attached study document.]`
      : `[QUIZ RESPONSE: I selected Option ${String.fromCharCode(65 + index)} ("${selectedText}") and got it INCORRECT. The correct answer was Option ${String.fromCharCode(65 + quiz.correct_index)} ("${quiz.options[quiz.correct_index]}"). YOU MUST: (1) Briefly explain why Option ${String.fromCharCode(65 + index)} was mistaken in 1 sentence, and (2) IMMEDIATELY CALL manage_board_grid with a NEW follow-up practice quiz (content_type="json_quiz") on this document to test me again!]`;
    
    classroomService.sendUserText(message);
  };

  return (
    <div className={styles.quizContainer}>
      <p className={styles.questionText}>{quiz.question}</p>

      <div className={styles.optionsList}>
        {quiz.options.map((option, idx) => {
          const letter = String.fromCharCode(65 + idx); // A, B, C, D
          let optionClass = styles.optionButton;

          if (submitted) {
            if (idx === quiz.correct_index) {
              optionClass += ` ${styles.optionCorrect}`;
            } else if (idx === selectedIndex) {
              optionClass += ` ${styles.optionIncorrect}`;
            }
          } else if (idx === selectedIndex) {
            optionClass += ` ${styles.optionSelected}`;
          }

          return (
            <button
              key={idx}
              className={optionClass}
              onClick={() => handleSelectOption(idx)}
              disabled={submitted}
            >
              <span className={styles.optionLetter}>{letter}</span>
              <span>{option}</span>
            </button>
          );
        })}
      </div>

    </div>
  );
};
