'use client';

import React from 'react';
import {
  X,
  Mail,
  User,
  Shield,
  Building,
  GraduationCap,
  HelpCircle,
  Coins,
  Brain,
  Zap,
} from 'lucide-react';
import { AdminUserDetails } from '../../interfaces/admin.interface';
import styles from './AdminUserDetailsModal.module.css';

interface AdminUserDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: AdminUserDetails | null;
  loading: boolean;
}

export const AdminUserDetailsModal: React.FC<AdminUserDetailsModalProps> = ({
  isOpen,
  onClose,
  user,
  loading,
}) => {
  if (!isOpen) return null;

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <div className={styles.headerTitleGroup}>
            <h2 className={styles.modalTitle}>User Account Details</h2>
            <span className={styles.modalSubtitle}>Comprehensive user profile & activity</span>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {loading || !user ? (
          <div className={styles.loadingContainer}>
            <div className={styles.spinner} />
            <span>Loading user details...</span>
          </div>
        ) : (
          <div className={styles.modalBody}>
            {/* User Profile Summary */}
            <div className={styles.profileCard}>
              <div className={styles.avatar}>
                {user.pic ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.pic} alt={user.full_name || user.email} />
                ) : (
                  <span>{(user.full_name || user.email).charAt(0).toUpperCase()}</span>
                )}
              </div>
              <div className={styles.profileInfo}>
                <div className={styles.nameRow}>
                  <h3 className={styles.userName}>{user.full_name || 'No Name Provided'}</h3>
                  <span
                    className={`${styles.statusBadge} ${
                      user.is_active ? styles.statusActive : styles.statusDisabled
                    }`}
                  >
                    {user.is_active ? 'Active' : 'Disabled'}
                  </span>
                </div>
                <div className={styles.emailRow}>
                  <Mail size={14} />
                  <span>{user.email}</span>
                </div>
                <div className={styles.idRow}>
                  <span>ID: {user.id}</span>
                </div>
              </div>
            </div>

            {/* Quick Stats Grid */}
            <div className={styles.statsGrid}>
              <div className={styles.statBox}>
                <div className={styles.statIcon}>
                  <GraduationCap size={16} />
                </div>
                <div className={styles.statDetails}>
                  <span className={styles.statValue}>{user.sessions_count}</span>
                  <span className={styles.statLabel}>Sessions</span>
                </div>
              </div>

              <div className={styles.statBox}>
                <div className={styles.statIcon}>
                  <HelpCircle size={16} />
                </div>
                <div className={styles.statDetails}>
                  <span className={styles.statValue}>{user.quizzes_count}</span>
                  <span className={styles.statLabel}>Quizzes Taken</span>
                </div>
              </div>

              <div className={styles.statBox}>
                <div className={styles.statIcon}>
                  <Coins size={16} />
                </div>
                <div className={styles.statDetails}>
                  <span className={styles.statValue}>
                    {(user.daily_tokens_consumed_today || 0).toLocaleString()}
                  </span>
                  <span className={styles.statLabel}>Tokens Today</span>
                </div>
              </div>

              <div className={styles.statBox}>
                <div className={`${styles.statIcon} ${styles.statIconZap}`}>
                  <Zap size={16} />
                </div>
                <div className={styles.statDetails}>
                  <span className={styles.statValue}>
                    {(user.total_tokens_consumed || 0).toLocaleString()}
                  </span>
                  <span className={styles.statLabel}>Total Tokens Spent</span>
                </div>
              </div>
            </div>

            {/* Account & Organization Details */}
            <div className={styles.section}>
              <h4 className={styles.sectionTitle}>Account & Role</h4>
              <div className={styles.detailsList}>
                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>
                    <Shield size={14} /> Role
                  </span>
                  <span className={styles.detailValueBadge}>{user.role}</span>
                </div>

                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>
                    <Building size={14} /> Organization
                  </span>
                  <span className={styles.detailValue}>
                    {user.organization_name || user.owned_organization_name || 'Personal Account (Standalone)'}
                  </span>
                </div>

                {user.is_org_owner && (
                  <div className={styles.detailRow}>
                    <span className={styles.detailLabel}>
                      <User size={14} /> Ownership
                    </span>
                    <span className={styles.detailValue}>
                      Owner of {user.owned_organization_name} (
                      {user.owned_organization_verified ? 'Verified' : 'Pending Verification'})
                    </span>
                  </div>
                )}

                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>
                    <Zap size={14} /> Providers
                  </span>
                  <span className={styles.detailValue}>
                    {user.providers.length > 0 ? user.providers.join(', ') : 'Password (JWT)'}
                  </span>
                </div>
              </div>
            </div>

            {/* AI Learning Profile (if student) */}
            {(user.learning_style || user.preferred_pace || user.teaching_approach) && (
              <div className={styles.section}>
                <h4 className={styles.sectionTitle}>
                  <Brain size={14} /> AI Tutor Persona
                </h4>
                <div className={styles.detailsList}>
                  {user.learning_style && (
                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>Learning Style</span>
                      <span className={styles.detailValue}>{user.learning_style}</span>
                    </div>
                  )}
                  {user.preferred_pace && (
                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>Preferred Pace</span>
                      <span className={styles.detailValue}>{user.preferred_pace}</span>
                    </div>
                  )}
                  {user.teaching_approach && (
                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>Teaching Approach</span>
                      <span className={styles.detailValue}>{user.teaching_approach}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        <div className={styles.modalFooter}>
          <button type="button" className={styles.closeModalBtn} onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
