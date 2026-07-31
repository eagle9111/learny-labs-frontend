'use client';
import React, { useEffect, useRef, useState } from 'react';
import { useConfirmDialogStore } from '@/core/store/confirmDialogStore';
import styles from './ConfirmDialog.module.css';

export const ConfirmDialog: React.FC = () => {
  const { isOpen, isProcessing, options, onConfirm, onCancel } = useConfirmDialogStore();
  const modalRef = useRef<HTMLDivElement>(null);
  const [inputValue, setInputValue] = useState('');

  // Close on escape key
  useEffect(() => {
    const closeOnEscapeKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isProcessing) {
        onCancel();
      }
    };
    window.addEventListener('keydown', closeOnEscapeKey);
    return () => window.removeEventListener('keydown', closeOnEscapeKey);
  }, [isOpen, isProcessing, onCancel]);

  // Reset input when dialog closes/opens
  useEffect(() => {
    if (!isOpen) {
      setInputValue('');
    }
  }, [isOpen]);

  if (!isOpen || !options) return null;

  const requiresMatch = !!options.requiredInputText;
  const isMatchCorrect = !requiresMatch || inputValue.trim() === options.requiredInputText;

  return (
    <div className={styles.overlay} onClick={() => !isProcessing && onCancel()}>
      <div 
        className={styles.modal} 
        onClick={(e) => e.stopPropagation()}
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
      >
        <h3 id="confirm-dialog-title" className={styles.title}>{options.title}</h3>
        <p className={styles.message}>{options.message}</p>

        {requiresMatch && (
          <div className={styles.verificationContainer}>
            <p className={styles.verificationPrompt}>
              Type <strong>{options.requiredInputText}</strong> to confirm deletion.
            </p>
            <input
              type="text"
              className={styles.verificationInput}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={options.placeholderText || "Enter name here..."}
              disabled={isProcessing}
            />
          </div>
        )}
        
        <div className={styles.actions}>
          <button className={styles.cancelBtn} onClick={onCancel} disabled={isProcessing}>
            {options.cancelText || 'Cancel'}
          </button>
          <button 
            className={`${styles.confirmBtn} ${options.isDestructive ? styles.destructive : ''}`} 
            onClick={onConfirm}
            disabled={isProcessing || !isMatchCorrect}
          >
            {isProcessing ? 'Processing...' : (options.confirmText || 'Confirm')}
          </button>
        </div>
      </div>
    </div>
  );
};
