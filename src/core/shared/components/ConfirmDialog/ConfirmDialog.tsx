'use client';
import React, { useEffect, useRef } from 'react';
import { useConfirm } from '@/core/contexts/ConfirmDialogContext';
import styles from './ConfirmDialog.module.css';

export const ConfirmDialog: React.FC = () => {
  const { isOpen, isProcessing, options, onConfirm, onCancel } = useConfirm();
  const modalRef = useRef<HTMLDivElement>(null);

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

  if (!isOpen || !options) return null;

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
        
        <div className={styles.actions}>
          <button className={styles.cancelBtn} onClick={onCancel} disabled={isProcessing}>
            {options.cancelText || 'Cancel'}
          </button>
          <button 
            className={`${styles.confirmBtn} ${options.isDestructive ? styles.destructive : ''}`} 
            onClick={onConfirm}
            disabled={isProcessing}
          >
            {isProcessing ? 'Processing...' : (options.confirmText || 'Confirm')}
          </button>
        </div>
      </div>
    </div>
  );
};
