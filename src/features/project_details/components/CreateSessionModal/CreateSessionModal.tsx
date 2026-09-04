'use client';

import React from 'react';
import { X, Plus, Loader2, Lock } from 'lucide-react';
import { useProjectDetailsStore } from '../../store/projectDetailsStore';
import { useTokenBudget } from '@/core/hooks/useTokenBudget';
import styles from './CreateSessionModal.module.css';

export interface CreateSessionModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  sessionName?: string;
  setSessionName?: (name: string) => void;
  sessionTime?: number;
  setSessionTime?: (time: number) => void;
  projectId?: string;
  existingSessionsCount?: number;
}

export const CreateSessionModal: React.FC<CreateSessionModalProps> = ({
  isOpen,
  onClose,
  sessionName: propsSessionName,
  setSessionName: propsSetSessionName,
  sessionTime: propsSessionTime,
  setSessionTime: propsSetSessionTime,
}) => {
  const { isLocked } = useTokenBudget();

  const storeIsOpen = useProjectDetailsStore((s) => s.isNewSessionModalOpen);
  const setIsNewSessionModalOpen = useProjectDetailsStore((s) => s.setIsNewSessionModalOpen);
  const storeSessionName = useProjectDetailsStore((s) => s.newSessionName);
  const setStoreSessionName = useProjectDetailsStore((s) => s.setNewSessionName);
  const storeSessionTime = useProjectDetailsStore((s) => s.newSessionTime);
  const setStoreSessionTime = useProjectDetailsStore((s) => s.setNewSessionTime);
  const storeSessionGoal = useProjectDetailsStore((s) => s.newSessionGoal);
  const setStoreSessionGoal = useProjectDetailsStore((s) => s.setNewSessionGoal);
  const isCreatingSession = useProjectDetailsStore((s) => s.isCreatingSession);
  const createSession = useProjectDetailsStore((s) => s.createSession);

  const activeIsOpen = isOpen ?? storeIsOpen;
  const handleClose = onClose ?? (() => setIsNewSessionModalOpen(false));
  const activeSessionName = propsSessionName ?? storeSessionName;
  const handleSessionNameChange = (val: string) => {
    if (propsSetSessionName) propsSetSessionName(val);
    setStoreSessionName(val);
  };

  const activeSessionTime = propsSessionTime ?? storeSessionTime;
  const handleSessionTimeChange = (val: number) => {
    if (propsSetSessionTime) propsSetSessionTime(val);
    setStoreSessionTime(val);
  };

  if (!activeIsOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createSession();
  };

  return (
    <div className={styles.modalOverlay} onClick={handleClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        {/* Mobile Bottom Sheet Grab Handle */}
        <div className={styles.sheetGrabHandle} />

        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>New Session</h2>
          <button
            type="button"
            className={styles.modalCloseBtn}
            onClick={handleClose}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className={styles.modalBody}>
            <div className={styles.modalFormGroup}>
              <label className={styles.modalLabel}>
                Session Name <span className={styles.requiredStar}>*</span>
              </label>
              <input
                type="text"
                value={activeSessionName}
                onChange={(e) => handleSessionNameChange(e.target.value)}
                placeholder="e.g. Session 1"
                className={styles.modalInput}
                maxLength={100}
                required
                autoFocus
              />
            </div>
            <div className={styles.modalFormGroupGap8}>
              <label className={`${styles.modalLabel} ${styles.durationLabelRow}`}>
                <span>Duration</span>
                <span className={styles.durationValue}>{activeSessionTime} min</span>
              </label>
              <input
                type="range"
                min={15}
                max={60}
                step={1}
                value={activeSessionTime}
                className={styles.rangeInput}
                style={{ '--fill-pct': `${Math.min(100, Math.max(0, ((activeSessionTime - 15) / (60 - 15)) * 100))}%` } as React.CSSProperties}
                onChange={(e) => handleSessionTimeChange(Number(e.target.value))}
              />
            </div>
            <div className={styles.modalFormGroupGap8}>
              <label className={styles.modalLabel}>
                Learning Goal <span className={styles.requiredStar}>*</span>
              </label>
              <input
                type="text"
                value={storeSessionGoal}
                onChange={(e) => setStoreSessionGoal(e.target.value)}
                className={styles.modalInput}
                placeholder="What do you want to learn today?"
                maxLength={1000}
                required
              />
            </div>
          </div>
          <div className={styles.modalFooter}>
            <button
              type="button"
              className={`${styles.modalButton} ${styles.modalButtonSecondary}`}
              onClick={handleClose}
              disabled={isCreatingSession}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`${styles.modalButton} ${styles.modalButtonPrimary}`}
              disabled={isCreatingSession || !activeSessionName.trim() || !storeSessionGoal.trim() || isLocked}
              title={isLocked ? 'Daily token credit limit reached.' : 'Create Session'}
            >
              <span className={styles.modalBtnIcon}>
                {isCreatingSession ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : isLocked ? (
                  <Lock size={16} />
                ) : (
                  <Plus size={16} />
                )}
                {isCreatingSession ? 'Creating...' : 'Create Session'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
