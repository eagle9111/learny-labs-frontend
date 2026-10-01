'use client';

import React from 'react';
import {
  X,
  Plus,
  Minus,
  Coins,
  ShieldAlert,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import {
  AdminUserBalanceItem,
  AdminCreditActionType,
} from '../../interfaces/adminPayment.interface';
import styles from './AdminCreditAdjustmentModal.module.css';

interface AdminCreditAdjustmentModalProps {
  isOpen: boolean;
  targetUser: AdminUserBalanceItem | null;
  actionType: AdminCreditActionType;
  amountStr: string;
  parsedAmount: number;
  reasonStr: string;
  isConfirmChecked: boolean;
  isSubmitting: boolean;
  errorMessage: string | null;
  validationError: string | null;
  isValid: boolean;
  currentBalance: number;
  calculatedNewBalance: number;
  onClose: () => void;
  onActionTypeChange: (type: AdminCreditActionType) => void;
  onAmountChange: (val: string) => void;
  onReasonChange: (val: string) => void;
  onConfirmChange: (checked: boolean) => void;
  onApplyPreset: (preset: number) => void;
  onSubmit: () => void;
}

export const AdminCreditAdjustmentModal: React.FC<AdminCreditAdjustmentModalProps> = ({
  isOpen,
  targetUser,
  actionType,
  amountStr,
  parsedAmount,
  reasonStr,
  isConfirmChecked,
  isSubmitting,
  errorMessage,
  isValid,
  currentBalance,
  calculatedNewBalance,
  onClose,
  onActionTypeChange,
  onAmountChange,
  onReasonChange,
  onConfirmChange,
  onApplyPreset,
  onSubmit,
}) => {
  if (!isOpen || !targetUser) return null;

  const presets = [25, 50, 100, 250, 500, 1000];

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div
        className={styles.modalContent}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="credit-modal-title"
      >
        {/* Header */}
        <div className={styles.modalHeader}>
          <div className={styles.titleArea}>
            <div className={styles.headerIcon}>
              <Coins size={18} />
            </div>
            <h2 id="credit-modal-title" className={styles.headerTitle}>
              Adjust User Credits
            </h2>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className={styles.modalBody}>
          {/* Target User Summary */}
          <div className={styles.userInfoBox}>
            <div className={styles.userDetails}>
              <span className={styles.userName}>
                {targetUser.full_name || 'Anonymous User'}
              </span>
              <span className={styles.userEmail}>{targetUser.email}</span>
            </div>
            <div className={styles.currentBalanceBadge}>
              <span className={styles.balanceLabel}>Current Balance</span>
              <span className={styles.balanceValue}>
                <Coins size={15} /> {currentBalance.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Action Segmented Control (Add vs Deduct) */}
          <div className={styles.segmentedControl}>
            <button
              type="button"
              className={`${styles.segmentBtn} ${
                actionType === AdminCreditActionType.ADD
                  ? styles.segmentBtnAddActive
                  : ''
              }`}
              onClick={() => onActionTypeChange(AdminCreditActionType.ADD)}
              disabled={isSubmitting}
            >
              <Plus size={15} />
              <span>Grant Free Credits (+)</span>
            </button>
            <button
              type="button"
              className={`${styles.segmentBtn} ${
                actionType === AdminCreditActionType.DEDUCT
                  ? styles.segmentBtnDeductActive
                  : ''
              }`}
              onClick={() => onActionTypeChange(AdminCreditActionType.DEDUCT)}
              disabled={isSubmitting}
            >
              <Minus size={15} />
              <span>Deduct Credits (-)</span>
            </button>
          </div>

          {/* Credit Amount Input */}
          <div className={styles.formGroup}>
            <label htmlFor="credit-amount-input" className={styles.label}>
              {actionType === AdminCreditActionType.ADD
                ? 'Credits to Grant'
                : 'Credits to Deduct'}
            </label>
            <input
              id="credit-amount-input"
              type="number"
              min="1"
              max="1000000"
              className={styles.input}
              value={amountStr}
              onChange={(e) => onAmountChange(e.target.value)}
              placeholder="e.g. 100"
              disabled={isSubmitting}
            />

            {/* Quick Presets */}
            <div className={styles.presetsRow}>
              {presets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={styles.presetChip}
                  onClick={() => onApplyPreset(preset)}
                  disabled={isSubmitting}
                >
                  {actionType === AdminCreditActionType.ADD ? `+${preset}` : `-${preset}`}
                </button>
              ))}
            </div>
          </div>

          {/* Projection Calculation */}
          <div className={styles.projectionCard}>
            <div className={styles.projectionItem}>
              <span className={styles.projectionLabel}>Starting</span>
              <span className={styles.projectionValue}>
                {currentBalance.toLocaleString()}
              </span>
            </div>
            <ArrowRight size={16} color="#94a3b8" />
            <div className={styles.projectionItem}>
              <span className={styles.projectionLabel}>Modification</span>
              <span
                className={`${styles.projectionValue} ${
                  actionType === AdminCreditActionType.ADD
                    ? styles.deltaAdd
                    : styles.deltaDeduct
                }`}
              >
                {actionType === AdminCreditActionType.ADD ? '+' : '-'}
                {parsedAmount.toLocaleString()}
              </span>
            </div>
            <ArrowRight size={16} color="#94a3b8" />
            <div className={styles.projectionItem}>
              <span className={styles.projectionLabel}>New Total</span>
              <span className={styles.projectionValue}>
                {calculatedNewBalance.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Reason Input */}
          <div className={styles.formGroup}>
            <label htmlFor="credit-reason-input" className={styles.label}>
              Audit Reason (Required for security logging)
            </label>
            <input
              id="credit-reason-input"
              type="text"
              className={styles.input}
              value={reasonStr}
              onChange={(e) => onReasonChange(e.target.value)}
              placeholder="e.g. Free trial promotional grant, support resolution..."
              disabled={isSubmitting}
            />
          </div>

          {/* Safety Confirmation Checkbox */}
          <label className={styles.confirmBox}>
            <input
              type="checkbox"
              className={styles.confirmCheckbox}
              checked={isConfirmChecked}
              onChange={(e) => onConfirmChange(e.target.checked)}
              disabled={isSubmitting}
            />
            <span className={styles.confirmText}>
              I confirm adjusting {parsedAmount} credits for {targetUser.email}.
              This action is logged in audit records and sends a notification to the user.
            </span>
          </label>

          {/* Error Message */}
          {errorMessage && (
            <div className={styles.errorAlert}>
              <ShieldAlert size={16} />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className={styles.modalFooter}>
          <button
            type="button"
            className={styles.cancelBtn}
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="button"
            className={styles.submitBtn}
            onClick={onSubmit}
            disabled={!isValid || isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 size={16} className={styles.spinner} />
                <span>Processing...</span>
              </>
            ) : (
              <span>
                Confirm {actionType === AdminCreditActionType.ADD ? 'Grant' : 'Deduction'}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
