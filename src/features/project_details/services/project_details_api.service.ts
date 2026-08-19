import { 
  fetchSessionOptions as fetchSessionOptionsApi,
  deleteDocumentAPI as deleteDocumentApi
} from '@/core/services/session.service';
import { 
  fetchProject, 
  updateProject, 
  createProjectSession,
  fetchProjectSessions,
  fetchProjectDocuments as fetchProjectDocumentsAPI,
  fetchProjectReports
} from '@/core/services/project.service';
import { Session, ProjectDocument, SessionTranscript, Project } from '@/core/interfaces/session.interface';
import { SessionOptions } from '@/core/interfaces/session-ui.interface';

import { 
  fetchProjectQuizzes,
  createProjectQuiz,
  fetchQuizToTake,
  saveQuizProgress,
  submitQuizAnswers,
  deleteProjectQuiz,
} from '@/core/services/quiz.service';
import {
  QuizSummary,
  CreateQuizRequestPayload,
  QuizTakeResponse,
  SaveQuizProgressPayload,
  QuizSubmitRequest,
  QuizSubmissionResult,
} from '@/core/interfaces/quiz.interface';

export interface AnalyzerOptionsResponse {
  subjects: { value: string; label: string }[];
  grade_levels: { value: string; label: string }[];
  curriculums: { code: string; name: string; flag: string; label: string; value?: string }[];
}

export const projectDetailsApiService = {
  fetchProject: async (id: string): Promise<Project> => {
    return await fetchProject(id);
  },
  fetchSessionOptions: async (): Promise<SessionOptions> => {
    return await fetchSessionOptionsApi();
  },
  updateProject: async (id: string, payload: Record<string, unknown>): Promise<Project> => {
    return await updateProject(id, payload);
  },
  deleteDocument: async (documentId: string): Promise<unknown> => {
    return await deleteDocumentApi(documentId);
  },
  fetchQuestionAnalyzerOptions: async (): Promise<AnalyzerOptionsResponse> => {
    const opts = await fetchSessionOptionsApi();
    return {
      subjects: [],
      grade_levels: (opts.grade_levels || []).map((item) => {
        if (typeof item === 'string') {
          return { value: item, label: item.charAt(0).toUpperCase() + item.slice(1) };
        }
        return { value: item.value, label: item.label };
      }),
      curriculums: (opts.curriculums || []).map((c: any) => ({
        code: c.value,
        name: c.label,
        flag: '',
        label: c.label,
        value: c.value
      }))
    };
  },
  fetchProjectDocuments: async (id: string): Promise<ProjectDocument[]> => {
    return await fetchProjectDocumentsAPI(id);
  },
  fetchSessionTranscripts: async (id: string): Promise<SessionTranscript[]> => {
    return [];
  },
  fetchProjectSessions: async (projectId: string): Promise<Session[]> => {
    return await fetchProjectSessions(projectId);
  },
  createSessionInProject: async (projectId: string, name: string, maxTime: number, learningGoal: string): Promise<Session> => {
    return await createProjectSession(projectId, { name, max_time_minutes: maxTime, learning_goal: learningGoal });
  },
  fetchProjectReports: async (projectId: string, timeFilter: string, sortOrder: string): Promise<any> => {
    return await fetchProjectReports(projectId, timeFilter, sortOrder);
  },
  fetchProjectQuizzes: async (projectId: string): Promise<QuizSummary[]> => {
    return await fetchProjectQuizzes(projectId);
  },
  createProjectQuiz: async (projectId: string, payload: CreateQuizRequestPayload): Promise<QuizSummary> => {
    return await createProjectQuiz(projectId, payload);
  },
  fetchQuizToTake: async (projectId: string, quizId: string): Promise<QuizTakeResponse> => {
    return await fetchQuizToTake(projectId, quizId);
  },
  saveQuizProgress: async (
    projectId: string,
    quizId: string,
    payload: SaveQuizProgressPayload
  ): Promise<{ success: boolean; saved_answers: Record<string, string>; seconds_elapsed: number }> => {
    return await saveQuizProgress(projectId, quizId, payload);
  },
  submitQuizAnswers: async (projectId: string, quizId: string, payload: QuizSubmitRequest): Promise<QuizSubmissionResult> => {
    return await submitQuizAnswers(projectId, quizId, payload);
  },
  deleteProjectQuiz: async (projectId: string, quizId: string): Promise<{ success: boolean; message: string }> => {
    return await deleteProjectQuiz(projectId, quizId);
  },
};

