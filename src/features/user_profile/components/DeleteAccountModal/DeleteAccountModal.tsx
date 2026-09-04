'use client';

import React, { useEffect } from 'react';
import { X, AlertTriangle, Trash2, Lock } from 'lucide-react';
import styles from './DeleteAccountModal.module.css';

interface DeleteAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  isOrg: boolean;
  userEmail: string;
  inputValue: string;
  onInputChange: (val: string) => void;
  loading: boolean;
  error: string | null;
  onConfirmDelete: (e: React.FormEvent) => void;
}

export const DeleteAccountModal: React.FC<DeleteAccountModalProps> = ({
  isOpen,
  onClose,
  isOrg,
  userEmail,
  inputValue,
  onInputChange,
  loading,
  error,
  onConfirmDelete,
}) => {
  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  // Freeze body scrolling
  useEffect(() => {
    if (!isOpen) return;

    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const isConfirmed = isOrg
    ? inputValue.length > 0
    : inputValue.trim().toLowerCase() === userEmail.toLowerCase() ||
      inputValue.trim().toUpperCase() === 'DELETE';

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        className={styles.modal}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-account-title"
      >
        <div className={styles.header}>
          <div className={styles.headerTitleGroup}>
            <div className={styles.dangerIconBox}>
              <AlertTriangle size={18} />
            </div>
            <h3 id="delete-account-title" className={styles.headerTitle}>
              {isOrg ? 'Delete Organization Workspace' : 'Delete Account'}
            </h3>
          </div>
          <button className={styles.closeButton} onClick={onClose} aria-label="Close dialog">
            <X size={20} />
          </button>
        </div>

        <form className={styles.content} onSubmit={onConfirmDelete}>
          <div className={styles.warningCard}>
            <p className={styles.warningText}>
              <strong>Warning:</strong> This action is permanent and cannot be undone. All your{' '}
              {isOrg ? 'institution classrooms, student diagnostics, and instructor' : 'learning sessions, quizzes, AI blackboard'} data
              will be permanently removed.
            </p>
          </div>

          <div className={styles.inputSection}>
            {isOrg ? (
              <>
                <label className={styles.inputLabel}>
                  <Lock size={13} />
                  <span>Enter your administrator password to confirm</span>
                </label>
                <input
                  type="password"
                  value={inputValue}
                  onChange={(e) => onInputChange(e.target.value)}
                  className={styles.textInput}
                  placeholder="••••••••"
                  maxLength={128}
                  autoFocus
                  required
                />
              </>
            ) : (
              <>
                <label className={styles.inputLabel}>
                  <span>
                    To confirm deletion, type <strong className={styles.highlightText}>{userEmail}</strong> or{' '}
                    <strong className={styles.highlightText}>DELETE</strong> below:
                  </span>
                </label>
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => onInputChange(e.target.value)}
                  className={styles.textInput}
                  placeholder={userEmail}
                  maxLength={100}
                  autoFocus
                  required
                />
              </>
            )}
          </div>

          {error && (
            <div className={styles.errorBanner}>
              <span>{error}</span>
            </div>
          )}

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={styles.deleteButton}
              disabled={loading || !isConfirmed}
            >
              <Trash2 size={15} />
              <span>{loading ? 'Deleting...' : 'Permanently Delete'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
