'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { X, ShieldCheck, ArrowRight, Loader2 } from 'lucide-react';
import { WhishIcon } from '../WhishIcon/WhishIcon';
import { PricingPack } from '@/features/landing/types/pricing.types';
import styles from './PaymentConfirmModal.module.css';

interface PaymentConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  pack: PricingPack | null;
  isProcessing: boolean;
}

export const PaymentConfirmModal: React.FC<PaymentConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  pack,
  isProcessing,
}) => {
  const [agreed, setAgreed] = useState<boolean>(false);

  // Reset agreement state when modal opens or closes
  useEffect(() => {
    if (isOpen) {
      setAgreed(false);
    }
  }, [isOpen]);

  if (!isOpen || !pack) {
    return null;
  }

  const displayPrice =
    pack.isSaleActive && pack.salePrice ? pack.salePrice : pack.price;

  return (
    <div
      className={styles.modalOverlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={onClose}
    >
      <div
        className={styles.modalCard}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className={styles.modalHeader}>
          <div className={styles.modalHeaderContent}>
            <div className={styles.modalTitleRow}>
              <ShieldCheck size={20} className={styles.shieldIcon} />
              <h3 id="confirm-modal-title" className={styles.modalTitle}>
                Review &amp; Confirm Purchase
              </h3>
            </div>
            <p className={styles.modalSubtitle}>
              Please verify your credit pack details and acknowledge our legal terms before proceeding to Whish Pay.
            </p>
          </div>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close confirmation dialog"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className={styles.modalBody}>
          {/* Selected Pack Summary Card */}
          <div className={styles.packSummaryCard}>
            <div className={styles.packSummaryLeft}>
              <span className={styles.packName}>{pack.name}</span>
              <span className={styles.packCredits}>
                {pack.credits.toLocaleString()} Study Credits
              </span>
            </div>
            <div className={styles.packSummaryRight}>
              <span className={styles.packPrice}>{displayPrice}</span>
              <span className={styles.packCurrency}>USD Total</span>
            </div>
          </div>

          {/* Legal Disclosures Box */}
          <div className={styles.legalDisclosuresBox}>
            <h4 className={styles.disclosuresHeading}>
              Pre-Payment Legal Disclosures
            </h4>
            <ul className={styles.disclosureList}>
              <li className={styles.disclosureItem}>
                <span className={styles.bulletDot} />
                <span className={styles.disclosureText}>
                  <strong className={styles.disclosureStrong}>Direct Credit Delivery:</strong>{' '}
                  All purchased study credits are deposited directly into your account balance immediately upon confirmed transaction completion and are directly yours to use.
                </span>
              </li>
              <li className={styles.disclosureItem}>
                <span className={styles.bulletDot} />
                <span className={styles.disclosureText}>
                  <strong className={styles.disclosureStrong}>Strict No Cash Refunds:</strong>{' '}
                  All sales are final. We do not offer cash, bank, or fiat money refunds under any circumstances.
                </span>
              </li>
              <li className={styles.disclosureItem}>
                <span className={styles.bulletDot} />
                <span className={styles.disclosureText}>
                  <strong className={styles.disclosureStrong}>Non-Refundable Used Credits:</strong>{' '}
                  Credits consumed during live voice tutoring sessions, dynamic blackboard derivations, or quiz generation cannot be refunded.
                </span>
              </li>
              <li className={styles.disclosureItem}>
                <span className={styles.bulletDot} />
                <span className={styles.disclosureText}>
                  <strong className={styles.disclosureStrong}>Error Compensation in Credits Only:</strong>{' '}
                  If an unexpected system, technical, or processing error occurs, our team will investigate and return{' '}
                  <strong className={styles.disclosureStrong}>credits back to your account balance (never money)</strong>.
                </span>
              </li>
              <li className={styles.disclosureItem}>
                <span className={styles.bulletDot} />
                <span className={styles.disclosureText}>
                  <strong className={styles.disclosureStrong}>Proof Required:</strong>{' '}
                  To resolve an error and claim credit replenishment, an official support ticket and a verifiable screenshot of your in-app Billing or Session History showing the timestamp and credit deduction is strictly required.
                </span>
              </li>
            </ul>

            <div className={styles.ownerNote}>
              Learny Labs is founded, developed, and owned by{' '}
              <span className={styles.ownerHighlight}>ALHASSAN KHALIL</span>. All payments are securely processed via Whish Pay.
            </div>
          </div>

          {/* Mandatory Agreement Checkbox */}
          <div className={styles.agreementContainer}>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                className={styles.checkboxInput}
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
              />
              <span className={styles.agreementText}>
                I have reviewed the pack details and agree to the{' '}
                <Link
                  href="/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.legalLink}
                  onClick={(e) => e.stopPropagation()}
                >
                  Terms of Use
                </Link>
                ,{' '}
                <Link
                  href="/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.legalLink}
                  onClick={(e) => e.stopPropagation()}
                >
                  Privacy Policy
                </Link>
                , and{' '}
                <Link
                  href="/refund"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.legalLink}
                  onClick={(e) => e.stopPropagation()}
                >
                  Refund Policy
                </Link>
                . I understand that all purchases are final with no cash refunds, and that technical errors are resolved via credit replenishment.
              </span>
            </label>
          </div>
        </div>

        {/* Modal Actions */}
        <div className={styles.modalFooter}>
          <button
            type="button"
            className={styles.cancelBtn}
            onClick={onClose}
            disabled={isProcessing}
          >
            Cancel
          </button>
          <button
            type="button"
            className={styles.payWhishBtn}
            onClick={onConfirm}
            disabled={!agreed || isProcessing}
          >
            {isProcessing ? (
              <>
                <Loader2 size={16} className={styles.spinner} />
                <span>Redirecting to Whish Pay...</span>
              </>
            ) : (
              <>
                <WhishIcon size={15} className={styles.whishIconMark} />
                <span>Confirm &amp; Pay via Whish</span>
                <ArrowRight size={14} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
