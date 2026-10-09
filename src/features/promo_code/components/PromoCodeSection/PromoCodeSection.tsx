'use client';

import React from 'react';
import { TicketPercent, Loader2, ArrowRight } from 'lucide-react';
import { usePromoCode } from '../../hooks/usePromoCode';
import styles from './PromoCodeSection.module.css';

interface PromoCodeSectionProps {
  onSuccess?: () => void;
}

export const PromoCodeSection: React.FC<PromoCodeSectionProps> = ({ onSuccess }) => {
  const {
    code,
    handleCodeChange,
    isRedeeming,
    redeem,
    maxLength,
  } = usePromoCode();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    redeem().then(() => {
      if (onSuccess) onSuccess();
    });
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.iconWrapper}>
            <TicketPercent size={22} />
          </div>
          <div className={styles.headerContent}>
            <h4 className={styles.title}>Redeem Promo Code</h4>
            <p className={styles.subtitle}>
              Enter a promotional code to add credits directly to your account.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.inputRow}>
            <div className={styles.inputWrapper}>
              <input
                id="promocode-input"
                type="text"
                className={styles.input}
                placeholder="PROMOCODE"
                value={code}
                onChange={(e) => handleCodeChange(e.target.value)}
                maxLength={maxLength}
                disabled={isRedeeming}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck="false"
              />
              <span className={`${styles.charCount} ${code.length === maxLength ? styles.charCountMax : ''}`}>
                {code.length}/{maxLength}
              </span>
            </div>

            <button
              id="redeem-promocode-btn"
              type="submit"
              className={styles.redeemBtn}
              disabled={isRedeeming || !code.trim()}
            >
              {isRedeeming ? (
                <>
                  <Loader2 size={16} className={styles.spinner} />
                  <span>Applying...</span>
                </>
              ) : (
                <>
                  <span>Apply Code</span>
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </div>

          <div className={styles.footerHint}>
            <span>• Codes are case-insensitive and can be redeemed once per account. Each redemption is permanently logged in your billing transactions.</span>
          </div>
        </form>
      </div>
    </div>
  );
};
