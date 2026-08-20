import { QuizStudentQuestion, QuestionGradingResult } from './quiz.interface';

export interface HardcoreQuizLaunchPayload {
  quiz_ids?: string[];
  session_ids?: string[];
  max_questions?: number;
}

export interface HardcoreQuizSessionResponse {
  questions: QuizStudentQuestion[];
  total_available_questions: number;
  covered_quiz_ids?: string[];
  covered_session_ids?: string[];
  is_unlocked: boolean;
  required_quizzes_count: number;
  current_quizzes_count: number;
}

export interface HardcoreQuizSubmitPayload {
  answers: Record<string, string | null>;
  seconds_elapsed: number;
  timed_out_question_ids: string[];
}

export interface HardcoreQuizResultResponse {
  score: number;
  total_questions: number;
  percentage: number;
  seconds_elapsed: number;
  timed_out_count: number;
  results: QuestionGradingResult[];
}
