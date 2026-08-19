'use client';

import React, { useRef } from 'react';
import {
  X,
  ListChecks,
  UploadCloud,
  FileText,
  Trash2,
  Sparkles,
  Loader2,
  Check,
  ArrowRight,
  ArrowLeft,
  Layers,
  Globe,
  GraduationCap,
  SlidersHorizontal,
  Radio,
  Circle,
  MessageSquare,
  Hash,
  Minus,
  Plus,
} from 'lucide-react';
import { Select } from '@/core/shared/components/Select/Select';
import { useCreateQuizForm } from '../../hooks/useCreateQuizForm';
import styles from './CreateQuizModal.module.css';

export interface CreateQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const CreateQuizModal: React.FC<CreateQuizModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    step,
    nextStep,
    prevStep,
    name,
    setName,
    maxQuestions,
    setMaxQuestions,
    handleMaxQuestionsChange,
    handleMaxQuestionsBlur,
    incrementQuestions,
    decrementQuestions,
    minQuestions,
    maxQuestionsLimit,
    prompt,
    setPrompt,
    maxPromptLength,
    promptLength,
    difficulty,
    setDifficulty,
    curriculum,
    setCurriculum,
    language,
    setLanguage,
    gradeLevel,
    setGradeLevel,
    difficultyOptions,
    curriculumOptions,
    languageOptions,
    gradeLevelOptions,
    availableSessions,
    selectedSessionId,
    selectSession,
    uploadedDocs,
    processFiles,
    removeDoc,
    fileError,
    formErrors,
    isSubmitting,
    isDragOver,
    setIsDragOver,
    handleSubmit,
  } = useCreateQuizForm({
    onSuccess: () => {
      onClose();
      if (onSuccess) {
        onSuccess();
      }
    },
  });

  if (!isOpen) return null;

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        {/* Mobile Bottom Sheet Grab Handle */}
        <div className={styles.sheetGrabHandle} />

        {/* Modal Header */}
        <div className={styles.modalHeader}>
          <div className={styles.modalHeaderTitleGroup}>
            <div className={styles.modalHeaderIconBadge}>
              <ListChecks size={18} />
            </div>
            <div>
              <h2 className={styles.modalTitle}>New MCQ Quiz</h2>
              <span className={styles.modalSubtitle}>
                Step {step} of 3 •{' '}
                {step === 1 ? 'General Details' : step === 2 ? 'Academic Filters' : 'Study Context'}
              </span>
            </div>
          </div>
          <button
            type="button"
            className={styles.modalCloseBtn}
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Wizard Step Indicator */}
        <div className={styles.stepsContainer}>
          <div
            className={`${styles.stepItem} ${
              step === 1 ? styles.stepActive : ''
            } ${step > 1 ? styles.stepCompleted : ''}`}
          >
            <div className={styles.stepNumber}>
              {step > 1 ? <Check size={12} /> : '1'}
            </div>
            <span>Details</span>
          </div>

          <div
            className={`${styles.stepSeparator} ${
              step > 1 ? styles.stepCompletedSeparator : ''
            }`}
          />

          <div
            className={`${styles.stepItem} ${
              step === 2 ? styles.stepActive : ''
            } ${step > 2 ? styles.stepCompleted : ''}`}
          >
            <div className={styles.stepNumber}>
              {step > 2 ? <Check size={12} /> : '2'}
            </div>
            <span>Filters</span>
          </div>

          <div
            className={`${styles.stepSeparator} ${
              step > 2 ? styles.stepCompletedSeparator : ''
            }`}
          />

          <div
            className={`${styles.stepItem} ${
              step === 3 ? styles.stepActive : ''
            }`}
          >
            <div className={styles.stepNumber}>3</div>
            <span>Context</span>
          </div>
        </div>

        {/* Form Body */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (step === 3) {
              handleSubmit();
            } else {
              nextStep();
            }
          }}
          className={styles.modalForm}
        >
          <div className={styles.modalScrollBody}>
            {/* STEP 1: Details */}
            {step === 1 && (
              <div className={styles.formSection}>
                <div className={styles.formGroup}>
                  <label className={styles.fieldLabel}>
                    Quiz Title <span className={styles.requiredStar}>*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Physics Optics Chapter 2"
                    className={`${styles.textInput} ${
                      formErrors.name ? styles.inputError : ''
                    }`}
                    required
                    autoFocus
                  />
                  {formErrors.name && (
                    <span className={styles.errorText}>{formErrors.name}</span>
                  )}
                </div>

                {/* Number of Questions (10 - 200) */}
                <div className={styles.formGroup}>
                  <div className={styles.labelWithCounter}>
                    <label className={styles.fieldLabel}>
                      Max Number of Questions <span className={styles.requiredStar}>*</span>
                    </label>
                    <span className={styles.inputHelperText}>
                      ({minQuestions} – {maxQuestionsLimit} questions)
                    </span>
                  </div>
                  <div className={styles.numberInputContainer}>
                    <div className={styles.stepperControlRow}>
                      <button
                        type="button"
                        className={styles.stepperBtn}
                        onClick={() => decrementQuestions(5)}
                        disabled={maxQuestions <= minQuestions}
                        title="Decrease by 5 questions"
                        aria-label="Decrease questions by 5"
                      >
                        <Minus size={15} />
                      </button>

                      <div className={styles.numberInputWrapper}>
                        <Hash size={16} className={styles.numberInputIcon} />
                        <input
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          value={maxQuestions === 0 ? '' : maxQuestions}
                          onChange={(e) => handleMaxQuestionsChange(e.target.value)}
                          onBlur={handleMaxQuestionsBlur}
                          placeholder="10"
                          className={`${styles.textInput} ${styles.numberInput} ${
                            formErrors.maxQuestions ? styles.inputError : ''
                          }`}
                          required
                        />
                      </div>

                      <button
                        type="button"
                        className={styles.stepperBtn}
                        onClick={() => incrementQuestions(5)}
                        disabled={maxQuestions >= maxQuestionsLimit}
                        title="Increase by 5 questions"
                        aria-label="Increase questions by 5"
                      >
                        <Plus size={15} />
                      </button>
                    </div>

                    <div className={styles.presetPillsRow}>
                      <span className={styles.presetPillsLabel}>Presets:</span>
                      {[10, 20, 50, 100, 150, 200].map((count) => (
                        <button
                          key={count}
                          type="button"
                          className={`${styles.presetPillBtn} ${
                            maxQuestions === count ? styles.presetPillBtnActive : ''
                          }`}
                          onClick={() => {
                            handleMaxQuestionsChange(count);
                          }}
                        >
                          {count}
                        </button>
                      ))}
                    </div>
                  </div>
                  {formErrors.maxQuestions && (
                    <span className={styles.errorText}>{formErrors.maxQuestions}</span>
                  )}
                </div>

                <div className={styles.formGroup}>
                  <div className={styles.labelWithCounter}>
                    <label className={styles.fieldLabel}>
                      Prompt / Focus Topic <span className={styles.requiredStar}>*</span>
                    </label>
                    <span
                      className={`${styles.charCounter} ${
                        promptLength > maxPromptLength ? styles.charCounterOverflow : ''
                      }`}
                    >
                      {promptLength}/{maxPromptLength}
                    </span>
                  </div>
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Specify key concepts, target formulas, or questions to emphasize..."
                    maxLength={maxPromptLength}
                    rows={4}
                    className={`${styles.textareaInput} ${
                      formErrors.prompt ? styles.inputError : ''
                    }`}
                    required
                  />
                  {formErrors.prompt && (
                    <span className={styles.errorText}>{formErrors.prompt}</span>
                  )}
                </div>
              </div>
            )}

            {/* STEP 2: Academic Filters */}
            {step === 2 && (
              <div className={styles.formSection}>
                <div className={styles.filtersGrid}>
                  {/* Difficulty */}
                  <div className={styles.formGroup}>
                    <div className={styles.filterLabelRow}>
                      <SlidersHorizontal size={14} />
                      <label className={styles.fieldLabel}>Difficulty</label>
                    </div>
                    <Select
                      options={difficultyOptions}
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value)}
                    />
                  </div>

                  {/* Curriculum */}
                  <div className={styles.formGroup}>
                    <div className={styles.filterLabelRow}>
                      <Layers size={14} />
                      <label className={styles.fieldLabel}>Curriculum</label>
                    </div>
                    <Select
                      options={curriculumOptions}
                      value={curriculum}
                      onChange={(e) => setCurriculum(e.target.value)}
                    />
                  </div>

                  {/* Language */}
                  <div className={styles.formGroup}>
                    <div className={styles.filterLabelRow}>
                      <Globe size={14} />
                      <label className={styles.fieldLabel}>Language</label>
                    </div>
                    <Select
                      options={languageOptions}
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                    />
                  </div>

                  {/* Grade Level */}
                  <div className={styles.formGroup}>
                    <div className={styles.filterLabelRow}>
                      <GraduationCap size={14} />
                      <label className={styles.fieldLabel}>Grade Level</label>
                    </div>
                    <Select
                      options={gradeLevelOptions}
                      value={gradeLevel}
                      onChange={(e) => setGradeLevel(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: Context & Data Sources */}
            {step === 3 && (
              <div className={styles.formSection}>
                {/* 1 Session Selector */}
                {availableSessions.length > 0 && (
                  <div className={styles.dataSourceGroup}>
                    <div className={styles.dataSourceLabelRow}>
                      <span className={styles.dataSourceLabel}>
                        Select 1 Session as Context (Optional)
                      </span>
                      {selectedSessionId && (
                        <button
                          type="button"
                          className={styles.clearSelectionBtn}
                          onClick={() => selectSession(selectedSessionId)}
                        >
                          Clear Selection
                        </button>
                      )}
                    </div>

                    <div className={styles.sessionsRadioList}>
                      {availableSessions.map((s) => {
                        const isSelected = selectedSessionId === s.id;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            className={`${styles.sessionRadioItem} ${
                              isSelected ? styles.sessionRadioItemSelected : ''
                            }`}
                            onClick={() => selectSession(s.id)}
                          >
                            <div className={styles.radioIconWrap}>
                              {isSelected ? (
                                <Radio size={16} className={styles.radioIconActive} />
                              ) : (
                                <Circle size={16} className={styles.radioIconInactive} />
                              )}
                            </div>
                            <div className={styles.sessionRadioInfo}>
                              <span className={styles.sessionRadioTitle}>{s.name}</span>
                              {s.learning_goal && (
                                <span className={styles.sessionRadioGoal}>
                                  {s.learning_goal}
                                </span>
                              )}
                            </div>
                            <MessageSquare size={14} className={styles.sessionMetaIcon} />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Document Dropzone */}
                <div className={styles.dataSourceGroup}>
                  <span className={styles.dataSourceLabel}>Study Documents (Optional)</span>

                  <div
                    className={`${styles.dropzone} ${
                      isDragOver ? styles.dropzoneActive : ''
                    }`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    role="button"
                    tabIndex={0}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept=".pdf,.doc,.docx,.md,.txt"
                      onChange={handleFileInputChange}
                      className={styles.hiddenFileInput}
                    />
                    <div className={styles.dropzoneIconCircle}>
                      <UploadCloud size={20} />
                    </div>
                    <div className={styles.dropzoneTextGroup}>
                      <span className={styles.dropzoneMainText}>
                        Click to upload or drag and drop
                      </span>
                      <span className={styles.dropzoneSubText}>
                        PDF, Word, Markdown, or Text (Max 10MB • Max 50 pages)
                      </span>
                    </div>
                  </div>

                  {fileError && <span className={styles.errorText}>{fileError}</span>}

                  {/* Uploaded Documents List */}
                  {uploadedDocs.length > 0 && (
                    <div className={styles.uploadedDocsList}>
                      {uploadedDocs.map((doc) => (
                        <div key={doc.id} className={styles.uploadedDocItem}>
                          <div className={styles.docInfo}>
                            <FileText size={16} className={styles.docIcon} />
                            <span className={styles.docName} title={doc.name}>
                              {doc.name}
                            </span>
                            <span className={styles.docSize}>({doc.formattedSize})</span>
                          </div>
                          <button
                            type="button"
                            className={styles.docRemoveBtn}
                            onClick={(e) => {
                              e.stopPropagation();
                              removeDoc(doc.id);
                            }}
                            title="Remove file"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className={styles.modalFooter}>
            <button
              type="button"
              className={`${styles.navBtn} ${styles.btnSecondary} ${
                step === 1 ? styles.btnHidden : ''
              }`}
              onClick={prevStep}
              disabled={isSubmitting}
            >
              <ArrowLeft size={15} />
              <span>Back</span>
            </button>

            {step < 3 ? (
              <button
                type="button"
                className={`${styles.navBtn} ${styles.btnPrimary}`}
                onClick={nextStep}
                disabled={
                  step === 1 &&
                  (!name.trim() ||
                    !prompt.trim() ||
                    !maxQuestions ||
                    maxQuestions < minQuestions ||
                    maxQuestions > maxQuestionsLimit)
                }
              >
                <span>Next</span>
                <ArrowRight size={15} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleSubmit()}
                className={`${styles.navBtn} ${styles.btnPrimary}`}
                disabled={
                  isSubmitting ||
                  !name.trim() ||
                  !prompt.trim() ||
                  !maxQuestions ||
                  maxQuestions < minQuestions ||
                  maxQuestions > maxQuestionsLimit
                }
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={16} />
                    <span>Generate</span>
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
