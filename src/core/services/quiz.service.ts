import { getRequest, postRequest, deleteRequest } from '@/core/apis/api_helpers';
import {
  QuizSummary,
  QuizTakeResponse,
  QuizDetailsResponse,
  CreateQuizRequestPayload,
  QuizSubmitRequest,
  QuizSubmissionResult,
  SaveQuizProgressPayload,
} from '../interfaces/quiz.interface';
import {
  HardcoreQuizLaunchPayload,
  HardcoreQuizSessionResponse,
  HardcoreQuizSubmitPayload,
  HardcoreQuizResultResponse,
} from '../interfaces/hardcore_quiz.interface';

export const fetchProjectQuizzes = async (projectId: string): Promise<QuizSummary[]> => {
  return getRequest<QuizSummary[]>(`/projects/${projectId}/quizzes`);
};

export const createProjectQuiz = async (
  projectId: string,
  payload: CreateQuizRequestPayload
): Promise<QuizSummary> => {
  return postRequest<QuizSummary, CreateQuizRequestPayload>(`/projects/${projectId}/quizzes`, payload);
};

export const fetchQuizDetails = async (
  projectId: string,
  quizId: string
): Promise<QuizDetailsResponse> => {
  return getRequest<QuizDetailsResponse>(`/projects/${projectId}/quizzes/${quizId}`);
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

export const retryProjectQuiz = async (
  projectId: string,
  quizId: string
): Promise<QuizSummary> => {
  return postRequest<QuizSummary, Record<string, never>>(
    `/projects/${projectId}/quizzes/${quizId}/retry`,
    {}
  );
};

export const continueProjectQuiz = async (
  projectId: string,
  quizId: string
): Promise<QuizSummary> => {
  return postRequest<QuizSummary, Record<string, never>>(
    `/projects/${projectId}/quizzes/${quizId}/continue`,
    {}
  );
};

export const fetchHardcoreQuizPool = async (
  projectId: string,
  payload: HardcoreQuizLaunchPayload = { max_questions: 50 }
): Promise<HardcoreQuizSessionResponse> => {
  return postRequest<HardcoreQuizSessionResponse, HardcoreQuizLaunchPayload>(
    `/projects/${projectId}/quizzes/hardcore/pool`,
    payload
  );
};

export const submitHardcoreQuiz = async (
  projectId: string,
  payload: HardcoreQuizSubmitPayload
): Promise<HardcoreQuizResultResponse> => {
  return postRequest<HardcoreQuizResultResponse, HardcoreQuizSubmitPayload>(
    `/projects/${projectId}/quizzes/hardcore/grade`,
    payload
  );
};
