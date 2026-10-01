'use client';

import React, { useRef, useState } from 'react';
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
  Search,
  ChevronDown,
  ChevronUp,
  Minus,
  Plus,
} from 'lucide-react';
import { Select } from '@/core/shared/components/Select/Select';
import { useCreateQuizForm } from '../../hooks/useCreateQuizForm';
import { useKeyboardAvoidance } from '../../hooks/useKeyboardAvoidance';
import { InsufficientCreditsModal } from '@/features/payment/components/InsufficientCreditsModal/InsufficientCreditsModal';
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
  const { containerRef } = useKeyboardAvoidance(isOpen);
  const [showInsufficientModal, setShowInsufficientModal] = useState<boolean>(false);

  const {
    step,
    nextStep,
    prevStep,
    name,
    setName,
    maxQuestions,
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
    filteredSessions,
    selectedSessionId,
    selectedSession,
    sessionSearchQuery,
    setSessionSearchQuery,
    isSessionDropdownOpen,
    setIsSessionDropdownOpen,
    selectSession,
    clearSelectedSession,
    uploadedDocs,
    processFiles,
    removeDoc,
    fileError,
    formErrors,
    isSubmitting,
    isLoadingOptions,
    isDragOver,
    setIsDragOver,
    costBreakdown,
    userCredits,
    hasSufficientCredits,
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
    <div ref={containerRef} className={styles.modalOverlay} onClick={onClose}>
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
                    maxLength={120}
                    className={`${styles.textInput} ${
                      formErrors.name ? styles.inputError : ''
                    }`}
                    required
                  />
                  {formErrors.name && (
                    <span className={styles.errorText}>{formErrors.name}</span>
                  )}
                </div>

                {/* Number of Questions (10 - 150) */}
                <div className={styles.formGroup}>
                  <div className={styles.labelWithCounter}>
                    <label className={styles.fieldLabel}>
                      Number of Questions <span className={styles.requiredStar}>*</span>
                    </label>
                    <span className={styles.inputHelperText}>
                      ({minQuestions} to {maxQuestionsLimit})
                    </span>
                  </div>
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
              isLoadingOptions ? (
                <div className={styles.loadingContainer}>
                  <Loader2 size={24} className={styles.spinner} />
                  <span>Loading academic options...</span>
                </div>
              ) : (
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
              )
            )}

            {/* STEP 3: Context & Data Sources */}
            {step === 3 && (
              <div className={styles.formSection}>
                {/* 1 Searchable Session Selector (Single selection) */}
                {/* Grounding Session Selector */}
                {availableSessions.length > 0 && (
                  <div className={styles.dataSourceGroup}>
                    <div className={styles.dataSourceLabelRow}>
                      <span className={styles.dataSourceLabel}>
                        Grounding Session <span className={styles.optionalTag}>(Optional)</span>
                      </span>
                    </div>

                    {/* Selected Session Sleek Card */}
                    {selectedSession ? (
                      <div className={styles.selectedSessionCard}>
                        <div className={styles.selectedSessionContent}>
                          <div className={styles.selectedSessionTitleRow}>
                            <span className={styles.sessionProjectBadge}>{selectedSession.projectName}</span>
                            <span className={styles.sessionSlashDivider}>/</span>
                            <span className={styles.selectedSessionTitle}>{selectedSession.name}</span>
                          </div>
                          {selectedSession.learning_goal && (
                            <p className={styles.selectedSessionGoal}>
                              {selectedSession.learning_goal}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          className={styles.removeSessionBtn}
                          onClick={clearSelectedSession}
                          title="Remove session"
                          aria-label="Remove session grounding"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    ) : (
                      /* Search Input & Dropdown Picker */
                      <div className={styles.searchableSelectWrapper}>
                        <div className={styles.searchBarContainer}>
                          <Search size={15} className={styles.searchBarIcon} />
                          <input
                            type="text"
                            value={sessionSearchQuery}
                            onChange={(e) => {
                              setSessionSearchQuery(e.target.value);
                              setIsSessionDropdownOpen(true);
                            }}
                            onFocus={() => setIsSessionDropdownOpen(true)}
                            placeholder="Search sessions by name, project, or goal..."
                            className={styles.sessionSearchInput}
                          />
                          {sessionSearchQuery ? (
                            <button
                              type="button"
                              className={styles.clearSearchBtn}
                              onClick={() => setSessionSearchQuery('')}
                              title="Clear search"
                            >
                              <X size={13} />
                            </button>
                          ) : (
                            <button
                              type="button"
                              className={styles.dropdownToggleBtn}
                              onClick={() => setIsSessionDropdownOpen((prev) => !prev)}
                              aria-label="Toggle sessions list"
                            >
                              {isSessionDropdownOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                            </button>
                          )}
                        </div>

                        {isSessionDropdownOpen && (
                          <div className={styles.sessionsDropdownList}>
                            {filteredSessions.length === 0 ? (
                              <div className={styles.noSessionsFound}>
                                No sessions matched &ldquo;{sessionSearchQuery}&rdquo;
                              </div>
                            ) : (
                              filteredSessions.map((s) => (
                                <button
                                  key={s.id}
                                  type="button"
                                  className={styles.sessionDropdownItem}
                                  onClick={() => selectSession(s.id)}
                                >
                                  <div className={styles.sessionItemInfo}>
                                    <div className={styles.sessionItemTitleRow}>
                                      <span className={styles.sessionProjectBadge}>{s.projectName}</span>
                                      <span className={styles.sessionSlashDivider}>/</span>
                                      <span className={styles.sessionItemTitle}>{s.name}</span>
                                    </div>
                                    {s.learning_goal && (
                                      <span className={styles.sessionItemGoal}>
                                        {s.learning_goal}
                                      </span>
                                    )}
                                  </div>
                                </button>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Document Dropzone */}
                <div className={styles.dataSourceGroup}>
                  <span className={styles.dataSourceLabel}>
                    Study Documents <span className={styles.optionalTag}>(Optional)</span>
                  </span>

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
                      multiple={false}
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
                        PDF, Word, Markdown, or Text (Max 1 document • Up to 50 pages • 10MB)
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
                onClick={() => {
                  if (!hasSufficientCredits) {
                    setShowInsufficientModal(true);
                    return;
                  }
                  handleSubmit();
                }}
                className={`${styles.navBtn} ${styles.btnPrimary}`}
                disabled={
                  isSubmitting ||
                  !name.trim() ||
                  !prompt.trim() ||
                  !maxQuestions ||
                  maxQuestions < minQuestions ||
                  maxQuestions > maxQuestionsLimit
                }
                title={`Pay ${costBreakdown.totalCredits} Credits`}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <span>Pay {costBreakdown.totalCredits} Credits</span>
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </div>

      <InsufficientCreditsModal
        isOpen={showInsufficientModal}
        onClose={() => setShowInsufficientModal(false)}
        requiredCredits={costBreakdown.totalCredits}
        currentCredits={userCredits}
        serviceTitle={`generating this ${maxQuestions}-question quiz`}
      />
    </div>
  );
};
