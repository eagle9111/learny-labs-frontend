import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useExamGenerator } from './useExamGenerator';
import { uploadExamTemplate } from '@/core/services/exam.service';
import { fetchSessionOptions } from '@/core/services/session.service';
import { showAlert } from '@/core/shared/alert';

export const useExamGeneratorForm = () => {
    const router = useRouter();
    const { createExam, isGenerating, error } = useExamGenerator();

    // Wizard Step State
    const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

    // Form Inputs
    const [prompt, setPrompt] = useState('');
    const [subject, setSubject] = useState('');
    const [language, setLanguage] = useState('English');
    const [difficulty, setDifficulty] = useState('Medium');
    const [gradeLevel, setGradeLevel] = useState('Grade 10');
    const [numQuestions, setNumQuestions] = useState<number>(5);
    const [curriculum, setCurriculum] = useState('');
    
    // Dynamic Options
    const [curriculumOptions, setCurriculumOptions] = useState<{value: string, label: string}[]>([]);
    const [gradeLevelOptions, setGradeLevelOptions] = useState<{value: string, label: string}[]>([]);
    const [languageOptions, setLanguageOptions] = useState<{value: string, label: string}[]>([]);

    // Template Upload State
    const [templateContext, setTemplateContext] = useState<string>('');
    const [isUploadingTemplate, setIsUploadingTemplate] = useState(false);
    const [uploadedTemplateName, setUploadedTemplateName] = useState<string | null>(null);
    const templateInputRef = useRef<HTMLInputElement>(null);

    // Source Material Upload State
    const [sourceContext, setSourceContext] = useState<string>('');
    const [isUploadingSource, setIsUploadingSource] = useState(false);
    const [uploadedSourceName, setUploadedSourceName] = useState<string | null>(null);
    const sourceInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const loadOptions = async () => {
            try {
                const data = await fetchSessionOptions();
                if (data.languages) {
                    const mappedLangs = data.languages.map((v: any) =>
                        typeof v === 'string'
                            ? { value: v, label: v }
                            : { value: v.value || v.label, label: v.label || v.value }
                    );
                    setLanguageOptions(mappedLangs);
                }
                if (data.curriculums) {
                    const mapped = data.curriculums.map((v: any) => 
                        typeof v === 'string' 
                            ? { value: v, label: v } 
                            : { value: v.value || v.code || '', label: v.label || v.name || v.value || v.code || '' }
                    );
                    setCurriculumOptions(mapped);
                }
                if (data.grade_levels) {
                    const mappedGrades = data.grade_levels.map((v: any) =>
                        typeof v === 'string'
                            ? { value: v, label: v }
                            : { value: v.value || v.label, label: v.label || v.value }
                    );
                    setGradeLevelOptions(mappedGrades);
                }
            } catch (err) {
                console.error(err);
            }
        };
        loadOptions();
    }, []);

    const handleFormSubmit = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();

        if (!prompt || !prompt.trim()) {
            showAlert.error("Please enter what the exam should cover.");
            setCurrentStep(1);
            return;
        }

        if (currentStep < 3) {
            setCurrentStep((prev) => (prev + 1) as 1 | 2 | 3);
            return;
        }

        await handleGenerate();
    };

    const handleGenerate = async () => {
        if (currentStep < 3) {
            setCurrentStep(3);
            return;
        }

        if (isUploadingTemplate || isUploadingSource) {
            showAlert.warning("Please wait until all uploaded template/source files have finished processing before generating.");
            return;
        }

        if (isGenerating) return;

        if (!prompt || !prompt.trim()) {
            showAlert.error("Please enter what the exam should cover.");
            setCurrentStep(1);
            return;
        }
        
        if (numQuestions < 1 || numQuestions > 9) {
            showAlert.error("Number of questions must be between 1 and 9");
            return;
        }
        
        const exam = await createExam({
            prompt,
            subject,
            language,
            difficulty,
            grade_level: gradeLevel || undefined,
            curriculum: curriculum || undefined,
            number_of_questions: numQuestions,
            template_context: templateContext || undefined,
            source_material: sourceContext || undefined
        });

        if (exam) {
            try {
                const React = await import('react');
                const { pdf } = await import('@react-pdf/renderer');
                const { ExamPdfDocument } = await import('../components/ExamPdfDocument/ExamPdfDocument');
                // @ts-ignore
                const blob = await pdf(React.createElement(ExamPdfDocument, { exam })).toBlob();
                const url = URL.createObjectURL(blob);
                window.open(url, '_blank');
            } catch (err) {
                console.error("Failed to auto-open PDF tab:", err);
            }
            router.push('/exams');
        }
    };

    const handleTemplateUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 10 * 1024 * 1024) {
            showAlert.error("File is too large. Maximum size is 10MB.");
            if (templateInputRef.current) templateInputRef.current.value = '';
            return;
        }

        setIsUploadingTemplate(true);
        try {
            const result = await uploadExamTemplate(file, 'template');
            setTemplateContext(result.text);
            setUploadedTemplateName(file.name);
            showAlert.success("Template extracted successfully!");
        } catch (err: any) {
            const detailMsg = err?.response?.data?.detail || err?.message || "Failed to parse document template.";
            showAlert.error(detailMsg);
            if (templateInputRef.current) templateInputRef.current.value = '';
        } finally {
            setIsUploadingTemplate(false);
        }
    };

    const handleSourceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 10 * 1024 * 1024) {
            showAlert.error("File is too large. Maximum size is 10MB.");
            if (sourceInputRef.current) sourceInputRef.current.value = '';
            return;
        }

        setIsUploadingSource(true);
        try {
            const result = await uploadExamTemplate(file, 'source');
            setSourceContext(result.text);
            setUploadedSourceName(file.name);
            showAlert.success("Source material extracted successfully!");
        } catch (err: any) {
            const detailMsg = err?.response?.data?.detail || err?.message || "Failed to parse source document.";
            showAlert.error(detailMsg);
            if (sourceInputRef.current) sourceInputRef.current.value = '';
        } finally {
            setIsUploadingSource(false);
        }
    };

    const removeTemplate = () => {
        setTemplateContext('');
        setUploadedTemplateName(null);
        if (templateInputRef.current) templateInputRef.current.value = '';
    };

    const removeSource = () => {
        setSourceContext('');
        setUploadedSourceName(null);
        if (sourceInputRef.current) sourceInputRef.current.value = '';
    };

    // Step Validation
    const canGoToStep2 = prompt.trim().length > 0;
    const canGoToStep3 = canGoToStep2;

    // Loading Messages Cycling
    const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);
    const loadingMessages = [
        "Analyzing exam topic & scope...",
        `Tailoring questions for ${gradeLevel || 'students'}...`,
        curriculum ? `Aligning with ${curriculum} standards...` : "Evaluating difficulty standards...",
        sourceContext ? "Extracting factual concepts from source material..." : "Synthesizing AI knowledge base...",
        `Translating & formatting output in ${language}...`,
        "Formulating questions, options & answer keys...",
        "Finalizing exam package..."
    ];

    useEffect(() => {
        if (!isGenerating) return;
        const interval = setInterval(() => {
            setLoadingMsgIdx((prev) => (prev + 1) % loadingMessages.length);
        }, 2200);
        return () => clearInterval(interval);
    }, [isGenerating, loadingMessages.length]);

    return {
        currentStep,
        setCurrentStep,
        canGoToStep2,
        canGoToStep3,
        prompt,
        setPrompt,
        subject,
        setSubject,
        language,
        setLanguage,
        difficulty,
        setDifficulty,
        gradeLevel,
        setGradeLevel,
        numQuestions,
        setNumQuestions,
        curriculum,
        setCurriculum,
        languageOptions,
        gradeLevelOptions,
        curriculumOptions,
        templateInputRef,
        isUploadingTemplate,
        uploadedTemplateName,
        handleTemplateUpload,
        removeTemplate,
        sourceInputRef,
        isUploadingSource,
        uploadedSourceName,
        handleSourceUpload,
        removeSource,
        isGenerating,
        loadingMessage: loadingMessages[loadingMsgIdx],
        handleFormSubmit,
        handleGenerate,
        error
    };
};
