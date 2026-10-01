'use client';

import React, { useState } from 'react';
import {
  X,
  Receipt,
  RotateCcw,
  AlertTriangle,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import { AdminTransactionItem } from '../../interfaces/adminPayment.interface';
import styles from './AdminTransactionDetailsModal.module.css';

interface AdminTransactionDetailsModalProps {
  transaction: AdminTransactionItem | null;
  onClose: () => void;
  onRefund: (transactionId: string, reason: string) => Promise<boolean>;
  isRefunding: boolean;
  refundError: string | null;
  refundSuccess: string | null;
}

export const AdminTransactionDetailsModal: React.FC<AdminTransactionDetailsModalProps> = ({
  transaction,
  onClose,
  onRefund,
  isRefunding,
  refundError,
  refundSuccess,
}) => {
  const [refundReason, setRefundReason] = useState<string>('Customer refund requested');
  const [showRefundPrompt, setShowRefundPrompt] = useState<boolean>(false);

  if (!transaction) return null;

  const isSuccess =
    transaction.status.toLowerCase() === 'success' ||
    transaction.status.toLowerCase() === 'completed';

  const handleConfirmRefund = async () => {
    if (!refundReason.trim()) return;
    const success = await onRefund(transaction.id, refundReason.trim());
    if (success) {
      setShowRefundPrompt(false);
    }
  };

  const formatDate = (isoString?: string | null): string => {
    if (!isoString) return 'N/A';
    try {
      return new Date(isoString).toLocaleString('en-US');
    } catch {
      return isoString;
    }
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div
        className={styles.modalContent}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tx-details-title"
      >
        {/* Header */}
        <div className={styles.modalHeader}>
          <div className={styles.titleArea}>
            <div className={styles.headerIcon}>
              <Receipt size={18} />
            </div>
            <h2 id="tx-details-title" className={styles.headerTitle}>
              Transaction Audit Details
            </h2>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className={styles.modalBody}>
          {refundSuccess && (
            <div className={`${styles.feedbackAlert} ${styles.alertSuccess}`}>
              {refundSuccess}
            </div>
          )}
          {refundError && (
            <div className={`${styles.feedbackAlert} ${styles.alertError}`}>
              {refundError}
            </div>
          )}

          <div className={styles.detailsGrid}>
            <div className={styles.detailItem}>
              <span className={styles.label}>Ticket / External ID</span>
              <span className={`${styles.value} ${styles.monospace}`}>
                {transaction.external_id || transaction.id}
              </span>
            </div>

            <div className={styles.detailItem}>
              <span className={styles.label}>Internal System ID</span>
              <span className={`${styles.value} ${styles.monospace}`}>
                {transaction.id}
              </span>
            </div>

            <div className={styles.detailItem}>
              <span className={styles.label}>Customer Email</span>
              <span className={styles.value}>
                {transaction.user_email || 'Not Recorded'}
              </span>
            </div>

            <div className={styles.detailItem}>
              <span className={styles.label}>Amount & Currency</span>
              <span className={styles.value}>
                ${transaction.amount.toFixed(2)} {transaction.currency}
              </span>
            </div>

            <div className={styles.detailItem}>
              <span className={styles.label}>Credits Awarded</span>
              <span className={styles.value}>
                +{transaction.credits.toLocaleString()} Credits
              </span>
            </div>

            <div className={styles.detailItem}>
              <span className={styles.label}>Status</span>
              <span className={styles.value}>{transaction.status.toUpperCase()}</span>
            </div>

            <div className={styles.detailItem}>
              <span className={styles.label}>Payment Provider</span>
              <span className={styles.value}>
                {transaction.provider ? transaction.provider.toUpperCase() : 'WHISH'}
              </span>
            </div>

            <div className={styles.detailItem}>
              <span className={styles.label}>Phone Number</span>
              <span className={styles.value}>
                {transaction.payer_phone_number || 'N/A'}
              </span>
            </div>

            <div className={styles.detailItem}>
              <span className={styles.label}>Created At</span>
              <span className={styles.value}>{formatDate(transaction.created_at)}</span>
            </div>

            <div className={styles.detailItem}>
              <span className={styles.label}>Settled At</span>
              <span className={styles.value}>{formatDate(transaction.settled_at)}</span>
            </div>

            {/* Audit Data */}
            <div className={styles.detailItemFull}>
              <span className={styles.label}>Client IP Address</span>
              <span className={`${styles.value} ${styles.monospace}`}>
                {transaction.ip_address || 'Not Recorded'}
              </span>
            </div>

            <div className={styles.detailItemFull}>
              <span className={styles.label}>User Agent</span>
              <span className={`${styles.value} ${styles.monospace}`}>
                {transaction.user_agent || 'Unknown'}
              </span>
            </div>

            {transaction.invoice && (
              <div className={styles.detailItemFull}>
                <span className={styles.label}>Invoice Number</span>
                <span className={styles.value}>{transaction.invoice}</span>
              </div>
            )}

            {transaction.collect_url && (
              <div className={styles.detailItemFull}>
                <span className={styles.label}>Payment URL</span>
                <a
                  href={transaction.collect_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.value}
                >
                  Open Checkout Link <ExternalLink size={12} />
                </a>
              </div>
            )}
          </div>

          {/* Failure reason if failed */}
          {(transaction.error_code || transaction.error_message) && (
            <div className={styles.errorBox}>
              <strong>Gateway Error:</strong> {transaction.error_code} -{' '}
              {transaction.error_message}
            </div>
          )}

          {/* Refund Section */}
          {isSuccess && (
            <div className={styles.refundSection}>
              <div className={styles.refundTitle}>
                <AlertTriangle size={15} />
                <span>Issue Transaction Refund</span>
              </div>

              {!showRefundPrompt ? (
                <div>
                  <button
                    type="button"
                    className={styles.refundBtn}
                    onClick={() => setShowRefundPrompt(true)}
                  >
                    <RotateCcw size={14} />
                    <span>Initiate Refund</span>
                  </button>
                </div>
              ) : (
                <>
                  <input
                    type="text"
                    className={styles.refundInput}
                    placeholder="Enter reason for refund..."
                    value={refundReason}
                    onChange={(e) => setRefundReason(e.target.value)}
                    disabled={isRefunding}
                  />
                  <div className={styles.refundActionRow}>
                    <button
                      type="button"
                      className={styles.refundBtn}
                      onClick={handleConfirmRefund}
                      disabled={isRefunding || !refundReason.trim()}
                    >
                      {isRefunding ? (
                        <>
                          <Loader2 size={14} />
                          <span>Processing Refund...</span>
                        </>
                      ) : (
                        <span>Confirm Refund (${transaction.amount.toFixed(2)})</span>
                      )}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className={styles.modalFooter}>
          <button type="button" className={styles.closeFooterBtn} onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
