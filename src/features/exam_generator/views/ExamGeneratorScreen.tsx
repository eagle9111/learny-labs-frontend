import React from 'react';
import { ArrowRight, ArrowLeft, Sparkles, UploadCloud, X, BrainCircuit } from 'lucide-react';
import { useExamGeneratorForm } from '../hooks/useExamGeneratorForm';
import styles from './ExamGeneratorScreen.module.css';
import { Select } from '@/core/shared/components/Select/Select';
import { InfoTooltip } from '@/core/shared/components/InfoTooltip/InfoTooltip';

export const ExamGeneratorScreen: React.FC = () => {
    const {
        currentStep,
        setCurrentStep,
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
        loadingMessage,
        handleFormSubmit,
        handleGenerate,
        error
    } = useExamGeneratorForm();

    // Standalone Loader View
    if (isGenerating) {
        return (
            <div className={styles.container}>
                <div className={styles.content}>
                    <div className={styles.fullScreenLoader}>
                        <div className={styles.loaderSpinnerWrapper}>
                            <div className={styles.loaderRing}></div>
                            <BrainCircuit className={styles.loaderIcon} size={36} />
                        </div>
                        <h2 className={styles.loaderTitle}>Generating AI Exam</h2>
                        <p className={styles.loaderStatusMessage}>
                            {loadingMessage}
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.content}>
                <div className={styles.formCard}>

                    {/* Step Indicator Header */}
                    <div className={styles.stepsContainer}>
                        <div 
                            className={`${styles.stepItem} ${currentStep === 1 ? styles.stepActive : ''} ${currentStep > 1 ? styles.stepCompleted : ''}`}
                            onClick={() => setCurrentStep(1)}
                        >
                            <div className={styles.stepNumber}>1</div>
                            <span>Exam Info</span>
                        </div>
                        <div className={`${styles.stepSeparator} ${currentStep > 1 ? styles.stepCompletedSeparator : ''}`} />
                        <div 
                            className={`${styles.stepItem} ${currentStep === 2 ? styles.stepActive : ''} ${currentStep > 2 ? styles.stepCompleted : ''}`}
                            onClick={() => {
                                if (prompt && prompt.trim()) {
                                    setCurrentStep(2);
                                }
                            }}
                        >
                            <div className={styles.stepNumber}>2</div>
                            <span>Standards</span>
                        </div>
                        <div className={`${styles.stepSeparator} ${currentStep > 2 ? styles.stepCompletedSeparator : ''}`} />
                        <div 
                            className={`${styles.stepItem} ${currentStep === 3 ? styles.stepActive : ''}`}
                            onClick={() => {
                                if (prompt && prompt.trim()) {
                                    setCurrentStep(3);
                                }
                            }}
                        >
                            <div className={styles.stepNumber}>3</div>
                            <span>Materials</span>
                        </div>
                    </div>

                    <form 
                        className={styles.form} 
                        onSubmit={handleFormSubmit}
                    >

                        {/* STEP 1: Exam Info */}
                        {currentStep === 1 && (
                            <div className={styles.stepContent}>
                                <div className={styles.formGroup}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <label>What should the exam cover? <span style={{ color: 'var(--color-error, #ef4444)' }}>*</span></label>
                                        <span style={{ fontSize: '0.8rem', color: prompt.length >= 500 ? 'var(--color-error)' : 'var(--color-text-secondary)' }}>
                                            {prompt.length} / 500
                                        </span>
                                    </div>
                                    <textarea 
                                        className={styles.lightTextarea} 
                                        value={prompt}
                                        onChange={(e) => setPrompt(e.target.value)}
                                        placeholder="e.g. A comprehensive mid-term exam on introductory cell biology focusing on mitosis and meiosis..."
                                        maxLength={500}
                                        required
                                    />
                                </div>

                                <div className={styles.gridTwoColumns}>
                                    <div className={styles.formGroup}>
                                        <label>Subject</label>
                                        <input 
                                            type="text" 
                                            className={styles.lightInput} 
                                            value={subject}
                                            onChange={(e) => setSubject(e.target.value)}
                                            placeholder="e.g. Biology, Physics, Mathematics"
                                        />
                                    </div>
                                    <Select 
                                        label="Output Language"
                                        value={language}
                                        onChange={(e) => setLanguage(e.target.value)}
                                        options={languageOptions.length > 0 ? languageOptions : [
                                            { value: 'English', label: 'English' },
                                            { value: 'Spanish', label: 'Spanish' },
                                            { value: 'French', label: 'French' },
                                            { value: 'German', label: 'German' },
                                            { value: 'Arabic', label: 'Arabic' }
                                        ]}
                                        searchable={true}
                                    />
                                </div>
                            </div>
                        )}

                        {/* STEP 2: Standards & Audience */}
                        {currentStep === 2 && (
                            <div className={styles.stepContent}>
                                <div className={styles.gridTwoColumns}>
                                    <Select 
                                        label="Grade Level"
                                        value={gradeLevel}
                                        onChange={(e) => setGradeLevel(e.target.value)}
                                        options={gradeLevelOptions.length > 0 ? gradeLevelOptions : [
                                            { value: 'Grade 1', label: 'Grade 1' },
                                            { value: 'Grade 2', label: 'Grade 2' },
                                            { value: 'Grade 3', label: 'Grade 3' },
                                            { value: 'Grade 4', label: 'Grade 4' },
                                            { value: 'Grade 5', label: 'Grade 5' },
                                            { value: 'Grade 6', label: 'Grade 6' },
                                            { value: 'Grade 7', label: 'Grade 7' },
                                            { value: 'Grade 8', label: 'Grade 8' },
                                            { value: 'Grade 9', label: 'Grade 9' },
                                            { value: 'Grade 10', label: 'Grade 10' },
                                            { value: 'Grade 11', label: 'Grade 11' },
                                            { value: 'Grade 12', label: 'Grade 12' },
                                            { value: 'University', label: 'University' },
                                            { value: 'Institute', label: 'Institute' }
                                        ]}
                                        searchable={true}
                                    />

                                    <Select 
                                        label="Curriculum"
                                        value={curriculum}
                                        onChange={(e) => setCurriculum(e.target.value)}
                                        options={curriculumOptions}
                                        searchable={true}
                                    />

                                    <Select 
                                        label="Difficulty"
                                        value={difficulty}
                                        onChange={(e) => setDifficulty(e.target.value)}
                                        options={[
                                            { value: 'Beginner', label: 'Beginner' },
                                            { value: 'Easy', label: 'Easy' },
                                            { value: 'Medium', label: 'Medium' },
                                            { value: 'Hard', label: 'Hard' },
                                            { value: 'Advanced', label: 'Advanced' }
                                        ]}
                                        searchable={true}
                                    />

                                    <Select 
                                        label="Questions (Max 9)"
                                        value={String(numQuestions)}
                                        onChange={(e) => setNumQuestions(Number(e.target.value))}
                                        options={[...Array(9)].map((_, i) => ({ value: String(i + 1), label: String(i + 1) }))}
                                        searchable={true}
                                    />
                                </div>
                            </div>
                        )}

                        {/* STEP 3: Reference Materials */}
                        {currentStep === 3 && (
                            <div className={styles.stepContent}>
                                <div className={styles.gridTwoColumns}>
                                    {/* Source Upload */}
                                    <div className={styles.formGroup}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <label>Source Material (Optional)</label>
                                            <InfoTooltip content="Max size: 10MB. Allowed: PDF, DOCX, TXT, MD, PNG, JPG. Max 50 pages." />
                                        </div>
                                        {!uploadedSourceName ? (
                                            <div className={styles.uploadBox} onClick={() => sourceInputRef.current?.click()}>
                                                <UploadCloud size={24} style={{ color: 'var(--color-text-secondary)', marginBottom: '0.5rem' }} />
                                                <span style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', textAlign: 'center' }}>
                                                    {isUploadingSource ? 'Extracting text...' : 'Click to upload source material'}
                                                </span>
                                                <input 
                                                    type="file" 
                                                    ref={sourceInputRef} 
                                                    onChange={handleSourceUpload} 
                                                    style={{ display: 'none' }} 
                                                    accept=".pdf,.docx,.txt,.md,.png,.jpg,.jpeg"
                                                />
                                            </div>
                                        ) : (
                                            <div className={styles.uploadedFileBox}>
                                                <span style={{ fontSize: '0.9rem', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.5rem', wordBreak: 'break-all' }}>
                                                    ✅ {uploadedSourceName}
                                                </span>
                                                <button type="button" onClick={removeSource} className={styles.removeFileBtn}>
                                                    <X size={16} />
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {/* Template Upload */}
                                    <div className={styles.formGroup}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <label>Formatting Template (Optional)</label>
                                            <InfoTooltip content="Max size: 10MB. Allowed: PDF, DOCX, TXT, MD, PNG, JPG. Max 5 pages." />
                                        </div>
                                        {!uploadedTemplateName ? (
                                            <div className={styles.uploadBox} onClick={() => templateInputRef.current?.click()}>
                                                <UploadCloud size={24} style={{ color: 'var(--color-text-secondary)', marginBottom: '0.5rem' }} />
                                                <span style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', textAlign: 'center' }}>
                                                    {isUploadingTemplate ? 'Extracting text...' : 'Click to upload formatting template'}
                                                </span>
                                                <input 
                                                    type="file" 
                                                    ref={templateInputRef} 
                                                    onChange={handleTemplateUpload} 
                                                    style={{ display: 'none' }} 
                                                    accept=".pdf,.docx,.txt,.md,.png,.jpg,.jpeg"
                                                />
                                            </div>
                                        ) : (
                                            <div className={styles.uploadedFileBox}>
                                                <span style={{ fontSize: '0.9rem', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.5rem', wordBreak: 'break-all' }}>
                                                    ✅ {uploadedTemplateName}
                                                </span>
                                                <button type="button" onClick={removeTemplate} className={styles.removeFileBtn}>
                                                    <X size={16} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Step Wizard Footer */}
                        <div className={styles.wizardFooter}>
                            <button
                                type="button"
                                onClick={() => setCurrentStep((prev) => (prev - 1) as 1 | 2 | 3)}
                                className={`${styles.navButton} ${styles.btnSecondary} ${currentStep === 1 ? styles.hidden : ''}`}
                            >
                                <ArrowLeft size={16} /> Previous
                            </button>

                            {currentStep < 3 ? (
                                <button
                                    type="submit"
                                    className={`${styles.navButton} ${styles.btnPrimary}`}
                                    disabled={!prompt || !prompt.trim()}
                                >
                                    Next <ArrowRight size={16} />
                                </button>
                            ) : (
                                <button
                                    type="submit"
                                    onClick={handleGenerate}
                                    className={`${styles.navButton} ${styles.btnPrimary}`}
                                    disabled={isGenerating || isUploadingTemplate || isUploadingSource || !prompt || !prompt.trim()}
                                >
                                    {isUploadingTemplate || isUploadingSource ? (
                                        'Processing Files...'
                                    ) : isGenerating ? (
                                        'Generating Exam...'
                                    ) : (
                                        <>
                                            Generate Exam <Sparkles size={16} />
                                        </>
                                    )}
                                </button>
                            )}
                        </div>

                        {error && <div className={styles.errorText}>{error}</div>}
                    </form>
                </div>
            </div>
        </div>
    );
};
