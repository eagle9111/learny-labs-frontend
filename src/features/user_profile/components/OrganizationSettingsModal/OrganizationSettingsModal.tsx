'use client';

import React, { useState, useEffect } from 'react';
import { X, Building2, Shield, Lock, CheckCircle2, AlertCircle, AlertTriangle, Trash2, TrendingUp } from 'lucide-react';
import { useOrgSettings } from '../../hooks/useOrgSettings';
import { useChangePassword } from '../../hooks/useChangePassword';
import { useDeleteAccount } from '../../hooks/useDeleteAccount';
import { DeleteAccountModal } from '../DeleteAccountModal/DeleteAccountModal';
import { OrgLimitRequestModal } from '@/features/organization/components/OrgLimitRequestModal/OrgLimitRequestModal';
import { ImageUploader } from '@/features/auth/components/ImageUploader/ImageUploader';
import styles from './OrganizationSettingsModal.module.css';

interface OrganizationSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type OrgTabType = 'general' | 'security' | 'danger';

export const OrganizationSettingsModal: React.FC<OrganizationSettingsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<OrgTabType>('general');
  const [isLimitModalOpen, setIsLimitModalOpen] = useState<boolean>(false);

  const {
    orgName,
    setOrgName,
    adminName,
    setAdminName,
    websiteUrl,
    setWebsiteUrl,
    logoUrl,
    loginEmail,
    verificationEmail,
    isVerified,
    maxStudents,
    handleLogoSelected,
    isSaving: isSavingOrg,
    error: orgError,
    successMessage: orgSuccess,
    handleSave: handleSaveOrg,
  } = useOrgSettings();

  const {
    oldPassword,
    setOldPassword,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    loading: isChangingPassword,
    error: passwordError,
    successMessage: passwordSuccess,
    handleChangePassword,
  } = useChangePassword();

  const {
    isOpen: isDeleteModalOpen,
    openModal: openDeleteModal,
    closeModal: closeDeleteModal,
    inputValue: deleteInputValue,
    setInputValue: setDeleteInputValue,
    loading: isDeleting,
    error: deleteError,
    isOrg,
    userEmail,
    handleDelete: handleConfirmDelete,
  } = useDeleteAccount();

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isDeleteModalOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, isDeleteModalOpen, onClose]);

  // Freeze background scrolling
  useEffect(() => {
    if (!isOpen) return;

    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const renderGeneralTab = () => {
    return (
      <form className={styles.formContainer} onSubmit={handleSaveOrg}>
        {/* Organization Logo Section */}
        <div className={styles.formSection}>
          <label className={styles.fieldLabel}>Organization Logo (Required)</label>
          <div className={styles.logoUploaderBox}>
            <ImageUploader
              onImageSelected={handleLogoSelected}
              currentImage={logoUrl || undefined}
            />
          </div>
        </div>

        {/* Editable Fields Grid */}
        <div className={styles.formGrid}>
          <div className={styles.inputGroup}>
            <label className={styles.fieldLabel}>Organization / School Name</label>
            <input
              type="text"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              className={styles.textInput}
              placeholder="e.g. Acme Academy"
              maxLength={150}
              required
            />
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.fieldLabel}>Primary Administrator Name</label>
            <input
              type="text"
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
              className={styles.textInput}
              placeholder="e.g. Dr. Jane Smith"
              maxLength={100}
            />
          </div>

          <div className={`${styles.inputGroup} ${styles.fullWidth}`}>
            <label className={styles.fieldLabel}>Website URL (Optional)</label>
            <input
              type="url"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              className={styles.textInput}
              placeholder="https://acme.edu"
              maxLength={2048}
            />
          </div>
        </div>

        {/* Non-Editable Email Safeguards */}
        <div className={styles.readOnlySection}>
          <div className={styles.readOnlyRow}>
            <div className={styles.readOnlyMeta}>
              <div className={styles.readOnlyTitleGroup}>
                <Lock size={13} className={styles.lockIcon} />
                <span className={styles.readOnlyTitle}>Organization Login Address</span>
                {isVerified && <CheckCircle2 size={13} className={styles.verifiedIcon} />}
              </div>
              <span className={styles.readOnlyHint}>
                Permanent institutional login address (non-editable)
              </span>
            </div>
            <div className={styles.readOnlyBadge}>{loginEmail || '—'}</div>
          </div>

          <div className={styles.readOnlyRow}>
            <div className={styles.readOnlyMeta}>
              <div className={styles.readOnlyTitleGroup}>
                <Lock size={13} className={styles.lockIcon} />
                <span className={styles.readOnlyTitle}>Verification / Recovery Email</span>
              </div>
              <span className={styles.readOnlyHint}>
                Secured gateway for Zoho password recovery (non-editable)
              </span>
            </div>
            <div className={styles.readOnlyBadge}>{verificationEmail || '—'}</div>
          </div>

          <div className={styles.readOnlyRow}>
            <div className={styles.readOnlyMeta}>
              <div className={styles.readOnlyTitleGroup}>
                <TrendingUp size={13} className={styles.lockIcon} />
                <span className={styles.readOnlyTitle}>Active Student Capacity</span>
              </div>
              <span className={styles.readOnlyHint}>
                Current maximum student accounts allowed for your organization
              </span>
            </div>
            <div className={styles.capacityActionRow}>
              <div className={styles.readOnlyBadge}>{maxStudents} Seats</div>
              <button
                type="button"
                className={styles.orgRequestLimitBtn}
                onClick={() => setIsLimitModalOpen(true)}
                title="Request capacity increase"
              >
                <TrendingUp size={12} />
                <span>Request Increase</span>
              </button>
            </div>
          </div>
        </div>

        {orgError && (
          <div className={styles.errorBanner}>
            <AlertCircle size={16} />
            <span>{orgError}</span>
          </div>
        )}

        {orgSuccess && (
          <div className={styles.successBanner}>
            <CheckCircle2 size={16} />
            <span>{orgSuccess}</span>
          </div>
        )}

        <button
          type="submit"
          className={styles.primaryButton}
          disabled={isSavingOrg}
        >
          {isSavingOrg ? 'Saving Settings...' : 'Save Organization Settings'}
        </button>
      </form>
    );
  };

  const renderSecurityTab = () => {
    return (
      <form className={styles.securityForm} onSubmit={handleChangePassword}>
        <div className={styles.inputGroup}>
          <label className={styles.fieldLabel}>Current Password</label>
          <input
            type="password"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            className={styles.textInput}
            placeholder="••••••••"
            maxLength={128}
            required
          />
        </div>

        <div className={styles.inputGroup}>
          <label className={styles.fieldLabel}>New Password</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className={styles.textInput}
            placeholder="••••••••"
            maxLength={128}
            required
          />
          <div className={styles.securityRequirements}>
            Must be at least 8 characters with 1 uppercase, 1 lowercase, 1 number, and 1 special character.
          </div>
        </div>

        <div className={styles.inputGroup}>
          <label className={styles.fieldLabel}>Confirm New Password</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={styles.textInput}
            placeholder="••••••••"
            maxLength={128}
            required
          />
        </div>

        {passwordError && (
          <div className={styles.errorBanner}>
            <AlertCircle size={16} />
            <span>{passwordError}</span>
          </div>
        )}

        {passwordSuccess && (
          <div className={styles.successBanner}>
            <CheckCircle2 size={16} />
            <span>{passwordSuccess}</span>
          </div>
        )}

        <button
          type="submit"
          className={styles.primaryButton}
          disabled={isChangingPassword}
        >
          {isChangingPassword ? 'Updating Password...' : 'Update Password'}
        </button>
      </form>
    );
  };

  const renderDangerTab = () => {
    return (
      <div className={styles.dangerZoneContainer}>
        <div className={styles.dangerCard}>
          <div className={styles.dangerCardHeader}>
            <div className={styles.dangerTitleGroup}>
              <div className={styles.dangerIconBox}>
                <Trash2 size={16} />
              </div>
              <div className={styles.dangerTextCol}>
                <h4 className={styles.dangerCardTitle}>Delete Organization Workspace</h4>
                <p className={styles.dangerCardDescription}>
                  Permanently delete this institution workspace, all instructor data, student mastery metrics, and custom domain routing. This action cannot be reversed.
                </p>
              </div>
            </div>
            <button
              type="button"
              className={styles.dangerDeleteBtn}
              onClick={openDeleteModal}
            >
              Delete Workspace
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <div className={styles.overlay} onClick={onClose}>
        <div
          className={styles.modal}
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-labelledby="org-modal-title"
        >
          <div className={styles.header}>
            <div className={styles.headerTitleGroup}>
              <Building2 size={18} className={styles.headerIcon} />
              <h3 id="org-modal-title" className={styles.headerTitle}>
                Organization Settings
              </h3>
            </div>
            <button className={styles.closeButton} onClick={onClose} aria-label="Close modal">
              <X size={20} />
            </button>
          </div>

          <div className={styles.tabs}>
            <button
              className={`${styles.tab} ${activeTab === 'general' ? styles.tabActive : ''}`}
              onClick={() => setActiveTab('general')}
            >
              <div className={styles.tabLabel}>
                <Building2 size={15} />
                <span>General Settings</span>
              </div>
            </button>

            <button
              className={`${styles.tab} ${activeTab === 'security' ? styles.tabActive : ''}`}
              onClick={() => setActiveTab('security')}
            >
              <div className={styles.tabLabel}>
                <Shield size={15} />
                <span>Security & Password</span>
              </div>
            </button>

            <button
              className={`${styles.tab} ${activeTab === 'danger' ? styles.tabDangerActive : ''}`}
              onClick={() => setActiveTab('danger')}
            >
              <div className={styles.tabLabel}>
                <AlertTriangle size={15} />
                <span>Danger Zone</span>
              </div>
            </button>
          </div>

          <div className={styles.content}>
            {activeTab === 'general'
              ? renderGeneralTab()
              : activeTab === 'security'
              ? renderSecurityTab()
              : renderDangerTab()}
          </div>
        </div>
      </div>

      {/* Delete Workspace Confirmation Dialog */}
      <DeleteAccountModal
        isOpen={isDeleteModalOpen}
        onClose={closeDeleteModal}
        isOrg={isOrg}
        userEmail={userEmail}
        inputValue={deleteInputValue}
        onInputChange={setDeleteInputValue}
        loading={isDeleting}
        error={deleteError}
        onConfirmDelete={handleConfirmDelete}
      />

      {/* Limit Increase Request Modal */}
      <OrgLimitRequestModal
        isOpen={isLimitModalOpen}
        onClose={() => setIsLimitModalOpen(false)}
        currentLimit={maxStudents}
      />
    </>
  );
};
