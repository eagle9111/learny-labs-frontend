import { getRequest, postRequest, deleteRequest } from '@/core/apis/api_helpers';
import {
  QuizSummary,
  QuizTakeResponse,
  CreateQuizRequestPayload,
  QuizSubmitRequest,
  QuizSubmissionResult,
  SaveQuizProgressPayload,
} from '../interfaces/quiz.interface';

export const fetchProjectQuizzes = async (projectId: string): Promise<QuizSummary[]> => {
  return getRequest<QuizSummary[]>(`/projects/${projectId}/quizzes`);
};

export const createProjectQuiz = async (
  projectId: string,
  payload: CreateQuizRequestPayload
): Promise<QuizSummary> => {
  return postRequest<QuizSummary, CreateQuizRequestPayload>(`/projects/${projectId}/quizzes`, payload);
};

export const fetchQuizToTake = async (
  projectId: string,
  quizId: string
): Promise<QuizTakeResponse> => {
  return getRequest<QuizTakeResponse>(`/projects/${projectId}/quizzes/${quizId}/take`);
};

export const saveQuizProgress = async (
  projectId: string,
  quizId: string,
  payload: SaveQuizProgressPayload
): Promise<{ success: boolean; saved_answers: Record<string, string>; seconds_elapsed: number }> => {
  return postRequest<
    { success: boolean; saved_answers: Record<string, string>; seconds_elapsed: number },
    SaveQuizProgressPayload
  >(`/projects/${projectId}/quizzes/${quizId}/progress`, payload);
};

export const submitQuizAnswers = async (
  projectId: string,
  quizId: string,
  payload: QuizSubmitRequest
): Promise<QuizSubmissionResult> => {
  return postRequest<QuizSubmissionResult, QuizSubmitRequest>(
    `/projects/${projectId}/quizzes/${quizId}/submit`,
    payload
  );
};

export const deleteProjectQuiz = async (
  projectId: string,
  quizId: string
): Promise<{ success: boolean; message: string }> => {
  return deleteRequest<{ success: boolean; message: string }>(
    `/projects/${projectId}/quizzes/${quizId}`
  );
};
