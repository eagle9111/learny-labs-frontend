'use client';

import React, { useState, useEffect } from 'react';
import { X, UserCheck, Shield } from 'lucide-react';
import {
  AdminOrgStudentItem,
  AdminOrgStudentUpdateRequest,
} from '../../interfaces/admin.interface';
import styles from './AdminOrgStudentEditModal.module.css';

interface AdminOrgStudentEditModalProps {
  student: AdminOrgStudentItem | null;
  onClose: () => void;
  onSave: (data: AdminOrgStudentUpdateRequest) => void;
  actionLoading: boolean;
}

export const AdminOrgStudentEditModal: React.FC<AdminOrgStudentEditModalProps> = ({
  student,
  onClose,
  onSave,
  actionLoading,
}) => {
  const [fullName, setFullName] = useState('');
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (student) {
      setFullName(student.full_name || '');
      setIsActive(student.is_active);
    }
  }, [student]);

  if (!student) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      full_name: fullName.trim() || undefined,
      is_active: isActive,
    });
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
          <h3 className={styles.modalTitle} style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <UserCheck size={16} /> Edit Student Account
          </h3>
          <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.modalForm}>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Email Address (Read-Only)</label>
            <input
              type="text"
              value={student.email}
              disabled
              className={styles.input}
              style={{ background: '#f8fafc', color: '#64748b' }}
            />
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.label}>Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Jane Doe"
              maxLength={100}
              className={styles.input}
            />
          </div>

          <div className={styles.fieldGroup} style={{ marginTop: '0.25rem' }}>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Shield size={14} style={{ color: isActive ? '#059669' : '#dc2626' }} />
                Account Active (Allowed to log in and study)
              </span>
            </label>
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
              className={styles.submitBtn}
              disabled={actionLoading}
            >
              {actionLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
