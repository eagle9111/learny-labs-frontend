import React, { useState, useEffect, useMemo } from 'react';
import { CheckCircle2, XCircle, Trash2 } from 'lucide-react';
import { classroomService } from '../../services/classroom.service';
import { audioPlayerService } from '../../services/audio_player.service';
import styles from './JsonQuizRenderer.module.css';

interface QuizData {
  question: string;
  options: string[];
  correct_index: number;
  explanation?: string;
  selected_index?: number;
  solved?: boolean;
}

interface JsonQuizRendererProps {
  jsonString: string;
  sessionId?: string;
  itemId?: string;
  onRemove?: () => void;
  onSolve?: (index: number, updatedJson: string) => void;
}

export const JsonQuizRenderer: React.FC<JsonQuizRendererProps> = ({
  jsonString,
  sessionId,
  itemId,
  onRemove,
  onSolve
}) => {
  let parsedQuiz: QuizData | null = null;
  try {
    parsedQuiz = JSON.parse(jsonString);
  } catch {
    parsedQuiz = null;
  }

  const quiz = parsedQuiz;

  const storageKey = useMemo(() => {
    if (!sessionId) return null;
    const identifier = itemId || (quiz?.question ? encodeURIComponent(quiz.question.slice(0, 40)) : 'quiz');
    return `learny_quiz_solved_${sessionId}_${identifier}`;
  }, [sessionId, itemId, quiz?.question]);

  const initialSolvedState = useMemo(() => {
    if (quiz && typeof quiz.selected_index === 'number' && quiz.solved) {
      return { selectedIndex: quiz.selected_index, submitted: true };
    }
    if (typeof window !== 'undefined' && storageKey) {
      try {
        const stored = localStorage.getItem(storageKey);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (typeof parsed?.selectedIndex === 'number') {
            return { selectedIndex: parsed.selectedIndex, submitted: true };
          }
        }
      } catch {
        // ignore
      }
    }
    return { selectedIndex: null, submitted: false };
  }, [quiz, storageKey]);

  const [selectedIndex, setSelectedIndex] = useState<number | null>(initialSolvedState.selectedIndex);
  const [submitted, setSubmitted] = useState<boolean>(initialSolvedState.submitted);

  useEffect(() => {
    if (quiz && typeof quiz.selected_index === 'number' && quiz.solved) {
      setSelectedIndex(quiz.selected_index);
      setSubmitted(true);
    } else if (storageKey && typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(storageKey);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (typeof parsed?.selectedIndex === 'number') {
            setSelectedIndex(parsed.selectedIndex);
            setSubmitted(true);
          }
        }
      } catch {
        // ignore
      }
    }
  }, [quiz?.selected_index, quiz?.solved, storageKey]);

  if (!quiz || !Array.isArray(quiz.options) || quiz.options.length === 0) {
    return <div className={styles.quizContainer}>No Options Provided</div>;
  }

  const handleSelectOption = (index: number) => {
    if (submitted || !quiz) return;
    setSelectedIndex(index);
    setSubmitted(true);

    const updatedQuiz: QuizData = {
      ...quiz,
      selected_index: index,
      solved: true
    };
    const updatedJson = JSON.stringify(updatedQuiz);

    if (storageKey && typeof window !== 'undefined') {
      try {
        localStorage.setItem(storageKey, JSON.stringify({ selectedIndex: index, solved: true }));
      } catch {
        // ignore
      }
    }

    if (onSolve) {
      onSolve(index, updatedJson);
    }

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

  const isSelectedCorrect = selectedIndex === quiz.correct_index;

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

      {submitted && quiz.explanation && (
        <div className={styles.explanationBox}>
          <div className={styles.explanationTitle}>Explanation</div>
          <div>{quiz.explanation}</div>
        </div>
      )}

      {submitted && (
        <div className={styles.solvedFooter}>
          <div className={styles.solvedStatusBadgeWrapper}>
            {isSelectedCorrect ? (
              <span className={styles.correctBadge}>
                <CheckCircle2 size={15} />
                <span>Correct Answer</span>
              </span>
            ) : (
              <span className={styles.incorrectBadge}>
                <XCircle size={15} />
                <span>
                  Incorrect (Correct: {String.fromCharCode(65 + quiz.correct_index)})
                </span>
              </span>
            )}
          </div>

          {onRemove && (
            <button
              type="button"
              className={styles.removeQuizBtn}
              onClick={(e) => {
                e.stopPropagation();
                if (storageKey && typeof window !== 'undefined') {
                  try {
                    localStorage.removeItem(storageKey);
                  } catch {
                    // ignore
                  }
                }
                onRemove();
              }}
              title="Remove solved question from board"
              aria-label="Remove question from board"
            >
              <Trash2 size={13} />
              <span>Remove from board</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

