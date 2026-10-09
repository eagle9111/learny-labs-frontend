'use client';

import React, { useState, useEffect } from 'react';
import { X, Loader2, BookOpen, UserCircle, AlertTriangle, Trash2, ShieldCheck, TicketPercent } from 'lucide-react';
import { useLearningProfile } from '../../hooks/useLearningProfile';
import { usePersonaProfile } from '../../hooks/usePersonaProfile';
import { useDeleteAccount } from '../../hooks/useDeleteAccount';
import { DeleteAccountModal } from '../DeleteAccountModal/DeleteAccountModal';
import { AccountSecurityTab } from '../AccountSecurityTab/AccountSecurityTab';
import { PromoCodeSection } from '@/features/promo_code/components/PromoCodeSection/PromoCodeSection';
import styles from './UserProfileModal.module.css';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabType = 'account' | 'learning' | 'persona' | 'promocode' | 'danger';

export const UserProfileModal: React.FC<UserProfileModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<TabType>('account');

  const {
    profile: learningProfile,
    isLoading: isLearningLoading,
    error: learningError
  } = useLearningProfile();

  const {
    profile: personaProfile,
    isLoading: isPersonaLoading,
    error: personaError
  } = usePersonaProfile();

  const {
    isOpen: isDeleteModalOpen,
    openModal: openDeleteModal,
    closeModal: closeDeleteModal,
    inputValue: deleteInputValue,
    setInputValue: setDeleteInputValue,
    loading: isDeleting,
    error: deleteError,
    isOrg,
    isStudent,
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

  const formatEnumString = (str: string) => {
    return str.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  };

  const getConfidenceLevel = (confidence: number): number => {
    return Math.min(100, Math.max(0, Math.round(confidence / 5) * 5));
  };

  const renderLearningProfile = () => {
    if (isLearningLoading) {
      return (
        <div className={styles.loading}>
          <Loader2 className={`animate-spin ${styles.spinner}`} size={28} />
          <p>Loading Learning Profile...</p>
        </div>
      );
    }

    if (learningError) {
      return (
        <div className={styles.error}>
          <p>{learningError}</p>
        </div>
      );
    }

    if (!learningProfile) return null;

    return (
      <div className={styles.grid}>
        <div className={styles.card}>
          <div className={styles.cardLabel}>Learning Style</div>
          <div className={styles.cardValue}>{formatEnumString(learningProfile.learning_style)}</div>
        </div>
        <div className={styles.card}>
          <div className={styles.cardLabel}>Preferred Pace</div>
          <div className={styles.cardValue}>{formatEnumString(learningProfile.preferred_pace)}</div>
        </div>
        <div className={`${styles.card} ${styles.fullWidth}`}>
          <div className={styles.cardLabel}>Interests</div>
          <div className={styles.cardValue}>{learningProfile.interests || 'Not specified'}</div>
        </div>
        <div className={styles.card}>
          <div className={styles.cardLabel}>Strengths</div>
          <div className={styles.cardValue}>{learningProfile.strengths || 'Not specified'}</div>
        </div>
        <div className={styles.card}>
          <div className={styles.cardLabel}>Weaknesses</div>
          <div className={styles.cardValue}>{learningProfile.weaknesses || 'Not specified'}</div>
        </div>
        <div className={`${styles.card} ${styles.fullWidth}`}>
          <div className={styles.cardLabel}>Learning Goals</div>
          <div className={styles.cardValue}>{learningProfile.goals || 'Not specified'}</div>
        </div>
      </div>
    );
  };

  const renderPersonaProfile = () => {
    if (isPersonaLoading) {
      return (
        <div className={styles.loading}>
          <Loader2 className={`animate-spin ${styles.spinner}`} size={28} />
          <p>Loading Persona Profile...</p>
        </div>
      );
    }

    if (personaError) {
      return (
        <div className={styles.error}>
          <p>{personaError}</p>
        </div>
      );
    }

    if (!personaProfile) return null;

    const confidenceLevel = getConfidenceLevel(personaProfile.understanding_confidence);

    return (
      <>
        <div className={styles.understandingMeter}>
          <div className={styles.meterHeader}>
            <div className={styles.meterLabel}>
              <BookOpen size={16} />
              <span>AI Understanding Rate</span>
            </div>
            <div className={styles.meterValue}>{personaProfile.understanding_confidence}%</div>
          </div>
          <div className={styles.meterTrack}>
            <div
              className={styles.meterFill}
              data-level={confidenceLevel}
            />
          </div>
        </div>

        <div className={styles.grid}>
          <div className={styles.card}>
            <div className={styles.cardLabel}>Frustration Tolerance</div>
            <div className={styles.cardValue}>{formatEnumString(personaProfile.frustration_tolerance)}</div>
          </div>
          <div className={styles.card}>
            <div className={styles.cardLabel}>Attention Span</div>
            <div className={styles.cardValue}>{formatEnumString(personaProfile.attention_span)}</div>
          </div>
          <div className={styles.card}>
            <div className={styles.cardLabel}>Motivation Level</div>
            <div className={styles.cardValue}>{formatEnumString(personaProfile.motivation_level)}</div>
          </div>
          <div className={styles.card}>
            <div className={styles.cardLabel}>Preferred Feedback Style</div>
            <div className={styles.cardValue}>{formatEnumString(personaProfile.preferred_feedback_style)}</div>
          </div>
          <div className={styles.card}>
            <div className={styles.cardLabel}>Communication Style</div>
            <div className={styles.cardValue}>{formatEnumString(personaProfile.communication_style)}</div>
          </div>
          <div className={`${styles.card} ${styles.fullWidth}`}>
            <div className={styles.cardLabel}>Custom Observations</div>
            <div className={styles.cardValue}>{personaProfile.custom_observations || 'No observations recorded'}</div>
          </div>
        </div>
      </>
    );
  };

  const renderDangerZone = () => {
    return (
      <div className={styles.dangerZoneContainer}>
        <div className={styles.dangerCard}>
          <div className={styles.dangerCardHeader}>
            <div className={styles.dangerTitleGroup}>
              <div className={styles.dangerIconBox}>
                <Trash2 size={18} />
              </div>
              <div className={styles.dangerTextCol}>
                <h4 className={styles.dangerCardTitle}>Delete Personal Account</h4>
                <p className={styles.dangerCardDescription}>
                  Permanently delete your personal profile, learning style diagnostics, and all saved session data. This action is immediate and cannot be undone.
                </p>
              </div>
            </div>
            <button
              type="button"
              className={styles.dangerDeleteBtn}
              onClick={openDeleteModal}
            >
              Delete Account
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
          aria-labelledby="profile-modal-title"
        >
          {/* Modal Sidebar Navigation */}
          <aside className={styles.sidebar}>
            <div className={styles.sidebarHeader}>
              <h3 id="profile-modal-title" className={styles.sidebarTitle}>Settings</h3>
              <button
                type="button"
                className={styles.mobileCloseButton}
                onClick={onClose}
                aria-label="Close settings"
              >
                <X size={18} />
              </button>
            </div>

            <nav className={styles.sidebarNav}>
              <button
                type="button"
                className={`${styles.navItem} ${activeTab === 'account' ? styles.navItemActive : ''}`}
                onClick={() => setActiveTab('account')}
              >
                <ShieldCheck size={16} />
                <span>Account & Security</span>
              </button>
              <button
                type="button"
                className={`${styles.navItem} ${activeTab === 'learning' ? styles.navItemActive : ''}`}
                onClick={() => setActiveTab('learning')}
              >
                <BookOpen size={16} />
                <span>Learning Profile</span>
              </button>
              <button
                type="button"
                className={`${styles.navItem} ${activeTab === 'persona' ? styles.navItemActive : ''}`}
                onClick={() => setActiveTab('persona')}
              >
                <UserCircle size={16} />
                <span>Persona Profile</span>
              </button>
              <button
                type="button"
                className={`${styles.navItem} ${activeTab === 'promocode' ? styles.navItemActive : ''}`}
                onClick={() => setActiveTab('promocode')}
              >
                <TicketPercent size={16} />
                <span>Promo Codes</span>
              </button>
              {!isStudent && (
                <button
                  type="button"
                  className={`${styles.navItem} ${styles.navItemDanger} ${styles.mobileDangerItem} ${activeTab === 'danger' ? styles.navItemDangerActive : ''}`}
                  onClick={() => setActiveTab('danger')}
                >
                  <AlertTriangle size={15} />
                  <span>Danger Zone</span>
                </button>
              )}
            </nav>

            {!isStudent && (
              <div className={styles.sidebarFooter}>
                <button
                  type="button"
                  className={`${styles.navItem} ${styles.navItemDanger} ${activeTab === 'danger' ? styles.navItemDangerActive : ''}`}
                  onClick={() => setActiveTab('danger')}
                >
                  <AlertTriangle size={15} />
                  <span>Danger Zone</span>
                </button>
              </div>
            )}
          </aside>

          {/* Modal Main Content Panel */}
          <main className={styles.mainPanel}>
            <div className={styles.panelHeader}>
              <div className={styles.panelHeaderInfo}>
                <h4 className={styles.panelTitle}>
                  {activeTab === 'account' && 'Account & Security'}
                  {activeTab === 'learning' && 'Learning Profile'}
                  {activeTab === 'persona' && 'Persona Profile'}
                  {activeTab === 'promocode' && 'Promo Codes'}
                  {activeTab === 'danger' && 'Danger Zone'}
                </h4>
                <p className={styles.panelSubtitle}>
                  {activeTab === 'account' && 'Manage your login credentials, provider link, and account authentication.'}
                  {activeTab === 'learning' && 'Your AI diagnostic learning style, strengths, and pacing preferences.'}
                  {activeTab === 'persona' && 'AI tutor communication style, motivation, and interaction behavior.'}
                  {activeTab === 'promocode' && 'Redeem promotional codes to add credits directly to your account.'}
                  {activeTab === 'danger' && 'Irreversible actions regarding your account and stored data.'}
                </p>
              </div>
              <button className={styles.desktopCloseButton} onClick={onClose} aria-label="Close modal">
                <X size={18} />
              </button>
            </div>

            <div className={styles.panelContent}>
              {activeTab === 'account' && <AccountSecurityTab />}
              {activeTab === 'learning' && renderLearningProfile()}
              {activeTab === 'persona' && renderPersonaProfile()}
              {activeTab === 'promocode' && <PromoCodeSection />}
              {activeTab === 'danger' && !isStudent && renderDangerZone()}
            </div>
          </main>
        </div>
      </div>

      {/* Delete Account Confirmation Dialog */}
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
    </>
  );
};
