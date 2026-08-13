import { useState, useCallback } from 'react';
import { generateExam, fetchExams, fetchExam, Exam, ExamCreatePayload } from '../../../core/services/exam.service';

export const useExamGenerator = () => {
    const [exams, setExams] = useState<Exam[]>([]);
    const [currentExam, setCurrentExam] = useState<Exam | null>(null);
    const [isGenerating, setIsGenerating] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const loadExams = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const data = await fetchExams();
            setExams(data);
        } catch (err: any) {
            setError(err.message || 'Failed to load exams');
        } finally {
            setIsLoading(false);
        }
    }, []);

    const loadExam = useCallback(async (examId: string) => {
        setIsLoading(true);
        setError(null);
        try {
            const data = await fetchExam(examId);
            setCurrentExam(data);
        } catch (err: any) {
            setError(err.message || 'Failed to load exam');
        } finally {
            setIsLoading(false);
        }
    }, []);

    const createExam = useCallback(async (payload: ExamCreatePayload) => {
        setIsGenerating(true);
        setError(null);
        try {
            const data = await generateExam(payload);
            setCurrentExam(data);
            setExams(prev => [data, ...prev]);
            return data;
        } catch (err: any) {
            setError(err.message || 'Failed to generate exam');
            return null;
        } finally {
            setIsGenerating(false);
        }
    }, []);

    return {
        exams,
        currentExam,
        isGenerating,
        isLoading,
        error,
        loadExams,
        loadExam,
        createExam
    };
};
