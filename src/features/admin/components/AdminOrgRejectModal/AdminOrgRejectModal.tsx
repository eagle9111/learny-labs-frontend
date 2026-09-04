'use client';

import React, { useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { AdminOrgListItem } from '../../interfaces/admin.interface';
import styles from './AdminOrgRejectModal.module.css';

interface AdminOrgRejectModalProps {
  organization: AdminOrgListItem | null;
  onClose: () => void;
  onConfirmReject: (reason?: string) => void;
  actionLoading: boolean;
}

export const AdminOrgRejectModal: React.FC<AdminOrgRejectModalProps> = ({
  organization,
  onClose,
  onConfirmReject,
  actionLoading,
}) => {
  const [reason, setReason] = useState('');

  if (!organization) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmReject(reason.trim() || undefined);
  };

  return (
    <div className={styles.modalBackdrop} onClick={onClose}>
      <div
        className={styles.modalContent}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className={styles.modalHeader}>
          <h3 className={styles.modalTitle} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <AlertTriangle size={17} /> Reject Organization Application
          </h3>
          <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className={styles.modalBody}>
            <p className={styles.warningText}>
              Are you sure you want to reject the registration request for{' '}
              <strong>{organization.org_name}</strong> ({organization.verification_email})?
            </p>

            <div className={styles.fieldGroup}>
              <label className={styles.label}>Reason for Rejection (Optional)</label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Incomplete institutional documentation or duplicate domain name."
                className={styles.textarea}
                maxLength={1000}
              />
              <span className={styles.helperText}>
                An email explaining this status will be automatically dispatched to {organization.verification_email}.
              </span>
            </div>
          </div>

          <div className={styles.modalFooter}>
            <button
              type="button"
              className={styles.cancelBtn}
              onClick={onClose}
              disabled={actionLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={styles.rejectBtn}
              disabled={actionLoading}
            >
              {actionLoading ? 'Rejecting...' : 'Confirm Rejection'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
