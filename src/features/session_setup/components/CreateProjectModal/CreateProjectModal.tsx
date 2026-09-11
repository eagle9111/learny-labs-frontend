'use client';

import React from 'react';
import { X, ArrowRight, ArrowLeft, Loader2, Lock, Check } from 'lucide-react';
import { useCreateProjectModal } from './hooks/useCreateProjectModal';
import { Select } from '@/core/shared/components/Select/Select';
import {
  TutorLanguage,
  TutorPersona,
  PriorKnowledgeLevel,
} from '@/core/interfaces/session.interface';
import styles from './CreateProjectModal.module.css';

export interface CreateProjectModalProps {
  isOpen: boolean;
  onClose?: () => void;
}

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { state, actions } = useCreateProjectModal(onClose);

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay} onClick={actions.handleClose}>
      <div
        className={styles.modalCard}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-project-title"
      >
        {/* Mobile Bottom Sheet Grab Handle */}
        <div className={styles.sheetGrabHandle} />

        {/* Modal Header */}
        <div className={styles.modalHeader}>
          <h2 id="create-project-title" className={styles.modalTitle}>
            Create New Project
          </h2>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={actions.handleClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Wizard Steps */}
        <div className={styles.stepsContainer}>
          <div
            className={`${styles.stepItem} ${
              state.step === 1 ? styles.stepActive : ''
            } ${state.step > 1 ? styles.stepCompleted : ''}`}
          >
            <div className={styles.stepNumber}>
              {state.step > 1 ? <Check size={12} /> : '1'}
            </div>
            <span>General</span>
          </div>

          <div
            className={`${styles.stepSeparator} ${
              state.step > 1 ? styles.stepCompletedSeparator : ''
            }`}
          />

          <div
            className={`${styles.stepItem} ${
              state.step === 2 ? styles.stepActive : ''
            } ${state.step > 2 ? styles.stepCompleted : ''}`}
          >
            <div className={styles.stepNumber}>
              {state.step > 2 ? <Check size={12} /> : '2'}
            </div>
            <span>Tutor</span>
          </div>

          <div
            className={`${styles.stepSeparator} ${
              state.step > 2 ? styles.stepCompletedSeparator : ''
            }`}
          />

          <div
            className={`${styles.stepItem} ${
              state.step === 3 ? styles.stepActive : ''
            }`}
          >
            <div className={styles.stepNumber}>3</div>
            <span>Curriculum</span>
          </div>
        </div>

        {/* Wizard Form */}
        <form
          id="create-project-form"
          className={styles.modalForm}
          onSubmit={(e) => {
            e.preventDefault();
            if (state.step < 3) {
              actions.nextStep();
            }
          }}
        >
          {/* STEP 1: Basic Info */}
          {state.step === 1 && (
            <div className={styles.stepContent}>
              <div className={styles.formGroup}>
                <label>
                  Project Name <span className={styles.requiredAsterisk}>*</span>
                </label>
                <input
                  type="text"
                  className={styles.inputField}
                  value={state.name}
                  onChange={(e) => actions.setName(e.target.value)}
                  placeholder="e.g. Calculus Midterm Study"
                  maxLength={100}
                  required
                  autoFocus
                />
              </div>

              <div className={styles.formGroup}>
                <label>
                  Subject <span className={styles.requiredAsterisk}>*</span>
                </label>
                <input
                  type="text"
                  className={styles.inputField}
                  value={state.subject}
                  onChange={(e) => actions.setSubject(e.target.value)}
                  placeholder="e.g. Mathematics, Biology, History"
                  maxLength={100}
                  required
                />
              </div>
            </div>
          )}

          {/* STEP 2: Tutor Settings */}
          {state.step === 2 && (
            state.isLoadingOptions ? (
              <div className={styles.loadingContainer}>
                <Loader2 size={24} className={styles.spinner} />
                <span>Loading tutor settings...</span>
              </div>
            ) : (
              <div className={styles.stepContent}>
                <div className={styles.gridTwoColumns}>
                  <Select
                    label="Language"
                    tooltip="The primary language the AI tutor will speak."
                    value={state.language}
                    required
                    onChange={(e) =>
                      actions.setLanguage(e.target.value as TutorLanguage)
                    }
                    options={
                      state.options?.languages.map((v) =>
                        typeof v === 'string'
                          ? {
                              value: v,
                              label: v.charAt(0).toUpperCase() + v.slice(1),
                            }
                          : { value: v.value, label: v.label }
                      ) || []
                    }
                  />

                  <Select
                    label="Tutor Persona"
                    tooltip="Choose how the AI behaves. e.g. Socratic guides with questions."
                    value={state.persona}
                    required
                    onChange={(e) =>
                      actions.setPersona(e.target.value as TutorPersona)
                    }
                    options={
                      state.options?.personas.map((v) =>
                        typeof v === 'string'
                          ? {
                              value: v,
                              label: v.charAt(0).toUpperCase() + v.slice(1),
                            }
                          : { value: v.value, label: v.label }
                      ) || []
                    }
                  />
                </div>

                <div className={styles.fullWidth}>
                  <Select
                    label="Prior Knowledge"
                    tooltip="How familiar are you with this topic?"
                    value={state.priorKnowledge}
                    required
                    onChange={(e) =>
                      actions.setPriorKnowledge(
                        e.target.value as PriorKnowledgeLevel
                      )
                    }
                    options={
                      state.options?.prior_knowledge.map((v) =>
                        typeof v === 'string'
                          ? {
                              value: v,
                              label: v.charAt(0).toUpperCase() + v.slice(1),
                            }
                          : { value: v.value, label: v.label }
                      ) || []
                    }
                  />
                </div>

                <div className={styles.gridTwoColumns}>
                  <Select
                    label="Curriculum"
                    tooltip="Regional curriculum standards applied to tutoring."
                    value={state.curriculum}
                    required
                    onChange={(e) => actions.setCurriculum(e.target.value)}
                    options={
                      state.options?.curriculums?.map((c) =>
                        typeof c === 'string'
                          ? { value: c, label: c }
                          : { value: c.value, label: c.label }
                      ) || []
                    }
                  />

                  <Select
                    label="Grade Level"
                    tooltip="Target academic difficulty level."
                    value={state.gradeLevel}
                    required
                    onChange={(e) => actions.setGradeLevel(e.target.value)}
                    options={
                      state.options?.grade_levels?.map((g) =>
                        typeof g === 'string'
                          ? { value: g, label: g }
                          : { value: g.value, label: g.label }
                      ) || []
                    }
                  />
                </div>
              </div>
            )
          )}

          {/* STEP 3: Curriculum & Grade */}
          {state.step === 3 && (
            <div className={styles.stepContent}>
              <div className={styles.gridTwoColumns}>
                <Select
                  label="Grade Level"
                  tooltip="Select your target academic grade level."
                  value={state.gradeLevel}
                  required
                  onChange={(e) => actions.setGradeLevel(e.target.value)}
                  options={
                    state.options?.grade_levels?.map((v) =>
                      typeof v === 'string'
                        ? { value: v, label: v }
                        : { value: v.value, label: v.label }
                    ) || []
                  }
                />

                <Select
                  label="Curriculum"
                  tooltip="Select your educational curriculum standard."
                  value={state.curriculum}
                  required
                  onChange={(e) => actions.setCurriculum(e.target.value)}
                  options={
                    state.options?.curriculums?.map((v) =>
                      typeof v === 'string'
                        ? { value: v, label: v }
                        : { value: v.value, label: v.label }
                    ) || []
                  }
                />
              </div>
            </div>
          )}
        </form>

        {/* Modal Footer Buttons */}
        <div className={styles.modalFooter}>
          <button
            key="btn-back"
            type="button"
            className={`${styles.footerBtn} ${styles.btnSecondary} ${
              state.step === 1 ? styles.hiddenBtn : ''
            }`}
            onClick={actions.prevStep}
            disabled={state.isLoading}
          >
            <ArrowLeft size={15} />
            <span>Back</span>
          </button>

          {state.step < 3 ? (
            <button
              key="btn-next"
              type="button"
              className={`${styles.footerBtn} ${styles.btnPrimary}`}
              onClick={actions.nextStep}
              disabled={state.isLoading || (state.step === 2 && state.isLoadingOptions)}
            >
              <span>Next</span>
              <ArrowRight size={15} />
            </button>
          ) : (
            <button
              key="btn-submit"
              type="button"
              onClick={() => actions.handleSubmit()}
              className={`${styles.footerBtn} ${styles.btnPrimary}`}
              disabled={
                state.isLoading ||
                state.isLocked ||
                !state.name.trim() ||
                !state.subject.trim()
              }
              title={
                state.isLocked
                  ? 'Daily token credit limit reached.'
                  : 'Create Project'
              }
            >
              {state.isLoading ? (
                <>
                  <Loader2 className="animate-spin" size={15} />
                  <span>Creating...</span>
                </>
              ) : state.isLocked ? (
                <>
                  <Lock size={15} />
                  <span>Limit Reached</span>
                </>
              ) : (
                <span>Create Project</span>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
