'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, ArrowRight, ArrowLeft, Sparkles } from 'lucide-react';
import { useSessionSetup } from '../../hooks/useSessionSetup';
import { Navbar } from '@/core/shared/components/Navbar/Navbar';
import { Select } from '@/core/shared/components/Select/Select';
import { Project } from '@/core/interfaces/session.interface';
import { TutorLanguage, TutorPersona, PriorKnowledgeLevel } from '@/core/interfaces/session.interface';
import styles from './SessionSetupScreen.module.css';

interface SessionSetupScreenProps {
  editSession?: Project | null;
  onClose?: () => void;
}

export const SessionSetupScreen: React.FC<SessionSetupScreenProps> = ({ editSession, onClose }) => {
  const router = useRouter();
  const { state, actions } = useSessionSetup(editSession, onClose);

  return (
    <div className={styles.container}>
      <Navbar 
        title={editSession ? "Edit Project" : "New Project"} 
        onBack={() => { if (onClose) onClose(); else router.push('/'); }}
      />
      <div className={styles.content}>
        <div className={styles.formCard}>
          
          {/* Step Indicator Header */}
          <div className={styles.stepsContainer}>
            <div className={`${styles.stepItem} ${state.step === 1 ? styles.stepActive : ''} ${state.step > 1 ? styles.stepCompleted : ''}`}>
              <div className={styles.stepNumber}>1</div>
              <span>Project Info</span>
            </div>
            <div className={`${styles.stepSeparator} ${state.step > 1 ? styles.stepCompletedSeparator : ''}`} />
            <div className={`${styles.stepItem} ${state.step === 2 ? styles.stepActive : ''} ${state.step > 2 ? styles.stepCompleted : ''}`}>
              <div className={styles.stepNumber}>2</div>
              <span>Tutor Settings</span>
            </div>
            <div className={`${styles.stepSeparator} ${state.step > 2 ? styles.stepCompletedSeparator : ''}`} />
            <div className={`${styles.stepItem} ${state.step === 3 ? styles.stepActive : ''}`}>
              <div className={styles.stepNumber}>3</div>
              <span>Objectives</span>
            </div>
          </div>

          <form id="setup-form" className={styles.form} onSubmit={actions.saveSessionSettings}>
            
            {/* STEP 1: Basic Info */}
            {state.step === 1 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div className={styles.formGroup}>
                  <label style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text-primary)' }}>
                    Project Name <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    type="text"
                    className={styles.lightInput}
                    value={state.name}
                    onChange={(e) => actions.setName(e.target.value)}
                    placeholder="e.g. Calculus Midterm Study"
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text-primary)' }}>
                    Subject <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    type="text"
                    className={styles.lightInput}
                    value={state.subject}
                    onChange={(e) => actions.setSubject(e.target.value)}
                    placeholder="e.g. Mathematics, Organic Chemistry, World History"
                    required
                  />
                </div>
              </div>
            )}

            {/* STEP 2: Tutor Settings */}
            {state.step === 2 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <Select
                    label="Language"
                    tooltip="The primary language the AI tutor should speak."
                    value={state.language}
                    required
                    onChange={(e) => actions.setLanguage(e.target.value as TutorLanguage)}
                    options={state.options?.languages.map(v => typeof v === 'string' ? { value: v, label: v.charAt(0).toUpperCase() + v.slice(1) } : { value: v.value, label: v.label }) || []}
                  />

                  <Select
                    label="Tutor Persona"
                    tooltip="Choose how the AI should behave. e.g. 'Socratic' will guide you with questions."
                    value={state.persona}
                    required
                    onChange={(e) => actions.setPersona(e.target.value as TutorPersona)}
                    options={state.options?.personas.map(v => typeof v === 'string' ? { value: v, label: v.charAt(0).toUpperCase() + v.slice(1) } : { value: v.value, label: v.label }) || []}
                  />
                </div>

                <div style={{ width: '50%', paddingRight: '10px' }}>
                  <Select
                    label="Prior Knowledge"
                    tooltip="How familiar are you with this topic? This helps the AI adjust its explanations."
                    value={state.priorKnowledge}
                    required
                    onChange={(e) => actions.setPriorKnowledge(e.target.value as PriorKnowledgeLevel)}
                    options={state.options?.prior_knowledge.map(v => typeof v === 'string' ? { value: v, label: v.charAt(0).toUpperCase() + v.slice(1) } : { value: v.value, label: v.label }) || []}
                  />
                </div>
              </div>
            )}

            {/* STEP 3: Scope & Objectives */}
            {state.step === 3 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <Select
                    label="Grade Level"
                    tooltip="Select your target academic grade level."
                    value={state.gradeLevel}
                    required
                    onChange={(e) => actions.setGradeLevel(e.target.value)}
                    options={state.options?.grade_levels?.map(v => typeof v === 'string' ? { value: v, label: v } : { value: v.value, label: v.label }) || []}
                  />

                  <Select
                    label="Curriculum"
                    tooltip="Select your curriculum framework."
                    value={state.curriculum}
                    required
                    onChange={(e) => actions.setCurriculum(e.target.value)}
                    options={state.options?.curriculums?.map(v => typeof v === 'string' ? { value: v, label: v } : { value: v.value, label: v.label }) || []}
                  />
                </div>
              </div>
            )}

            {/* Step Wizard Buttons Footer */}
            <div className={styles.wizardFooter}>
              <button 
                type="button" 
                className={`${styles.navButton} ${styles.btnSecondary}`}
                onClick={actions.prevStep}
                disabled={state.isLoading}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '8px',
                  visibility: state.step > 1 ? 'visible' : 'hidden'
                }}
              >
                <ArrowLeft size={16} /> Back
              </button>

              {state.step < 3 ? (
                <button 
                  key="next-step-btn"
                  type="button" 
                  className={`${styles.navButton} ${styles.btnPrimary}`}
                  onClick={actions.nextStep}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  Next <ArrowRight size={16} />
                </button>
              ) : (
                <button 
                  key="submit-form-btn"
                  type="submit" 
                  form="setup-form"
                  className={`${styles.navButton} ${styles.btnPrimary}`}
                  disabled={state.isLoading}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  {state.isLoading ? (
                    <>
                      <Loader2 className="animate-spin" size={16} />
                      Creating Project...
                    </>
                  ) : (
                    'Create Project'
                  )}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
