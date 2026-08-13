import { getRequest, postRequest, deleteRequest } from '../apis/api_helpers';

export interface MiniQuestion {
    text: string;
    answer: string;
}

export interface ExamQuestion {
    id: string;
    exam_id: string;
    question_text: string;
    sub_questions: MiniQuestion[] | null;
    answer_key: string;
    diagram?: Record<string, any> | null;
    order: number;
}

export interface Exam {
    id: string;
    project_id: string | null;
    user_id: string;
    prompt: string;
    subject: string | null;
    difficulty: string | null;
    curriculum?: string | null;
    grade_level?: string | null;
    language?: string | null;
    number_of_questions: number;
    status: 'PENDING' | 'COMPLETED' | 'FAILED';
    created_at: string;
    updated_at: string;
    questions: ExamQuestion[];
}

export interface ExamCreatePayload {
    prompt: string;
    subject?: string;
    difficulty?: string;
    grade_level?: string;
    curriculum?: string;
    language?: string;
    number_of_questions: number;
    template_context?: string;
    source_material?: string;
}

export const generateExam = async (payload: ExamCreatePayload): Promise<Exam> => {
    return postRequest<Exam, ExamCreatePayload>('/exams/', payload);
};

export const uploadExamTemplate = async (file: File, type: 'template' | 'source' = 'template'): Promise<{text: string}> => {
    const formData = new FormData();
    formData.append('file', file);
    return postRequest<{text: string}, FormData>(`/exams/extract-template?type=${type}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
};

export const fetchExams = async (): Promise<Exam[]> => {
    return getRequest(`/exams/`);
};

export const fetchExam = async (examId: string): Promise<Exam> => {
    return getRequest(`/exams/${examId}`);
};

export const deleteExam = async (examId: string): Promise<void> => {
    return deleteRequest(`/exams/${examId}`);
};
