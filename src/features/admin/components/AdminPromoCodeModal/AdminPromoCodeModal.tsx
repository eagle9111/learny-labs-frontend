'use client';

import React, { useState, useEffect } from 'react';
import { X, TicketPercent, Loader2, AlertCircle } from 'lucide-react';
import {
  AdminPromoCode,
  CreatePromoCodeDto,
  UpdatePromoCodeDto,
} from '../../interfaces/admin_promo_code.interface';
import styles from './AdminPromoCodeModal.module.css';

interface AdminPromoCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  promo: AdminPromoCode | null;
  onSave: (dto: CreatePromoCodeDto | UpdatePromoCodeDto) => Promise<void>;
  isSubmitting: boolean;
  error: string | null;
}

const MAX_PROMO_CHARS = 10;
const MAX_PROMO_CREDITS = 100;

export const AdminPromoCodeModal: React.FC<AdminPromoCodeModalProps> = ({
  isOpen,
  onClose,
  promo,
  onSave,
  isSubmitting,
  error,
}) => {
  const [code, setCode] = useState<string>('');
  const [credits, setCredits] = useState<number>(25);
  const [maxRedemptions, setMaxRedemptions] = useState<number>(50);
  const [isActive, setIsActive] = useState<boolean>(true);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (promo) {
      setCode(promo.code);
      setCredits(promo.credits);
      setMaxRedemptions(promo.max_redemptions);
      setIsActive(promo.is_active);
    } else {
      setCode('');
      setCredits(25);
      setMaxRedemptions(50);
      setIsActive(true);
    }
    setValidationError(null);
  }, [promo, isOpen]);

  if (!isOpen) return null;

  const handleCodeChange = (raw: string) => {
    const clean = raw.replace(/\s+/g, '').toUpperCase().slice(0, MAX_PROMO_CHARS);
    setCode(clean);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) {
      setValidationError('Promo code name is required');
      return;
    }

    if (cleanCode.length > MAX_PROMO_CHARS) {
      setValidationError(`Code length cannot exceed ${MAX_PROMO_CHARS} characters`);
      return;
    }

    const parsedCredits = Number(credits);
    if (isNaN(parsedCredits) || parsedCredits < 1 || parsedCredits > MAX_PROMO_CREDITS) {
      setValidationError(`Credits must be between 1 and ${MAX_PROMO_CREDITS}`);
      return;
    }

    const parsedMaxRedemptions = Number(maxRedemptions);
    if (isNaN(parsedMaxRedemptions) || parsedMaxRedemptions < 1) {
      setValidationError('Max users must be at least 1');
      return;
    }

    if (promo && parsedMaxRedemptions < promo.redemption_count) {
      setValidationError(`Max users cannot be lower than current redemptions (${promo.redemption_count})`);
      return;
    }

    const dto = {
      code: cleanCode,
      credits: Math.floor(parsedCredits),
      max_redemptions: Math.floor(parsedMaxRedemptions),
      is_active: isActive,
    };

    await onSave(dto);
  };

  return (
    <div className={styles.backdrop} onClick={onClose} role="dialog" aria-modal="true">
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div className={styles.titleGroup}>
            <div className={styles.iconBadge}>
              <TicketPercent size={18} />
            </div>
            <h3 className={styles.title}>
              {promo ? `Edit Promo Code: ${promo.code}` : 'Create New Promo Code'}
            </h3>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close"
            disabled={isSubmitting}
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {(error || validationError) && (
            <div className={styles.errorBanner} role="alert">
              <AlertCircle size={15} />
              <span>{validationError || error}</span>
            </div>
          )}

          <div className={styles.field}>
            <label className={styles.label} htmlFor="promo-code-input">
              <span>Code Name / Key</span>
              <span className={styles.labelHint}>{code.length}/{MAX_PROMO_CHARS} chars</span>
            </label>
            <input
              id="promo-code-input"
              type="text"
              className={`${styles.input} ${styles.codeInput}`}
              placeholder="e.g. WELCOME10"
              value={code}
              onChange={(e) => handleCodeChange(e.target.value)}
              maxLength={MAX_PROMO_CHARS}
              disabled={isSubmitting}
              autoFocus
              required
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="promo-credits-input">
              <span>Credits Given</span>
              <span className={styles.labelHint}>Max {MAX_PROMO_CREDITS} credits</span>
            </label>
            <input
              id="promo-credits-input"
              type="number"
              className={styles.input}
              min={1}
              max={MAX_PROMO_CREDITS}
              value={credits}
              onChange={(e) => setCredits(Math.min(MAX_PROMO_CREDITS, Math.max(1, Number(e.target.value))))}
              disabled={isSubmitting}
              required
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="promo-max-users-input">
              <span>Max Number of Users</span>
              <span className={styles.labelHint}>
                {promo ? `Current uses: ${promo.redemption_count}` : 'Total redemption limit'}
              </span>
            </label>
            <input
              id="promo-max-users-input"
              type="number"
              className={styles.input}
              min={promo ? promo.redemption_count : 1}
              value={maxRedemptions}
              onChange={(e) => setMaxRedemptions(Math.max(1, Number(e.target.value)))}
              disabled={isSubmitting}
              required
            />
          </div>

          <label className={styles.checkboxRow}>
            <input
              type="checkbox"
              className={styles.checkbox}
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              disabled={isSubmitting}
            />
            <span className={styles.checkboxLabel}>Active (Available for users to redeem)</span>
          </label>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.cancelBtn}
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={styles.submitBtn}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={14} className={styles.spinner} />
                  <span>Saving...</span>
                </>
              ) : (
                <span>{promo ? 'Save Changes' : 'Create Code'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
