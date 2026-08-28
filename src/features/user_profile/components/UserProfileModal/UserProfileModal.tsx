'use client';

import React, { useState, useEffect } from 'react';
import { X, Loader2, BookOpen, UserCircle, AlertTriangle, Trash2 } from 'lucide-react';
import { useLearningProfile } from '../../hooks/useLearningProfile';
import { usePersonaProfile } from '../../hooks/usePersonaProfile';
import { useDeleteAccount } from '../../hooks/useDeleteAccount';
import { DeleteAccountModal } from '../DeleteAccountModal/DeleteAccountModal';
import styles from './UserProfileModal.module.css';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabType = 'learning' | 'persona' | 'danger';

export const UserProfileModal: React.FC<UserProfileModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<TabType>('learning');
  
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

  const renderLearningProfile = () => {
    if (isLearningLoading) {
      return (
        <div className={styles.loading}>
          <Loader2 className={`animate-spin ${styles.spinner}`} size={32} />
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
          <Loader2 className={`animate-spin ${styles.spinner}`} size={32} />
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

    return (
      <>
        <div className={styles.understandingMeter}>
          <div className={styles.meterHeader}>
            <div className={styles.meterLabel}>
              <BookOpen size={16} />
              AI Understanding Rate
            </div>
            <div className={styles.meterValue}>{personaProfile.understanding_confidence}%</div>
          </div>
          <div className={styles.meterTrack}>
            <div 
              className={styles.meterFill} 
              style={{ width: `${personaProfile.understanding_confidence}%` }} 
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
                <Trash2 size={16} />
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
          <div className={styles.header}>
            <h3 id="profile-modal-title" className={styles.headerTitle}>User Profile & Settings</h3>
            <button className={styles.closeButton} onClick={onClose} aria-label="Close modal">
              <X size={20} />
            </button>
          </div>

          <div className={styles.tabs}>
            <button 
              className={`${styles.tab} ${activeTab === 'learning' ? styles.tabActive : ''}`}
              onClick={() => setActiveTab('learning')}
            >
              <div className={styles.tabLabel}>
                <BookOpen size={16} />
                <span>Learning Profile</span>
              </div>
            </button>
            <button 
              className={`${styles.tab} ${activeTab === 'persona' ? styles.tabActive : ''}`}
              onClick={() => setActiveTab('persona')}
            >
              <div className={styles.tabLabel}>
                <UserCircle size={16} />
                <span>Persona Profile</span>
              </div>
            </button>
            {!isStudent && (
              <button 
                className={`${styles.tab} ${activeTab === 'danger' ? styles.tabDangerActive : ''}`}
                onClick={() => setActiveTab('danger')}
              >
                <div className={styles.tabLabel}>
                  <AlertTriangle size={15} />
                  <span>Danger Zone</span>
                </div>
              </button>
            )}
          </div>

          <div className={styles.content}>
            {activeTab === 'learning'
              ? renderLearningProfile()
              : activeTab === 'persona'
              ? renderPersonaProfile()
              : !isStudent
              ? renderDangerZone()
              : renderLearningProfile()}
          </div>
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
