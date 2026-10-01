import React from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, ChevronDown, User as UserIcon, Building2, Users, BarChart2, ShieldCheck, FileText, Copy, Check, Bell, LifeBuoy, Star, CreditCard } from 'lucide-react';
import Image from 'next/image';
import learnyLabsLogo from '@/assets/logo/learny_labs_icon.png';
import { DropdownMenu } from '@/core/shared/components/DropdownMenu/DropdownMenu';
import { UserProfileModal } from '../UserProfileModal/UserProfileModal';
import { OrganizationSettingsModal } from '../OrganizationSettingsModal/OrganizationSettingsModal';
import { HelpReportsModal } from '../HelpReportsModal/HelpReportsModal';
import { AppReviewModal } from '@/features/review/components/AppReviewModal/AppReviewModal';
import { TokenArcAvatar, TokenBudgetHeaderCard } from '../TokenArcAvatar/TokenArcAvatar';
import { BillingModal } from '@/features/payment/components/BillingModal/BillingModal';
import { usePaymentStore } from '@/features/payment/store/paymentStore';
import { useUserProfileMenu } from '../../hooks/useUserProfileMenu';
import styles from './UserProfileMenu.module.css';

export const UserProfileMenu: React.FC = () => {
  const router = useRouter();
  const {
    user,
    isOrg,
    isStudent,
    avatarPic,
    displayName,
    email,
    headerImgError,
    handleImageError,
    isProfileModalOpen,
    openProfileModal,
    closeProfileModal,
    isOrgModalOpen,
    openOrgModal,
    closeOrgModal,
    isHelpModalOpen,
    openHelpModal,
    closeHelpModal,
    isReviewModalOpen,
    openReviewModal,
    closeReviewModal,
    copiedId,
    handleCopyUserId,
    logoutUser,
  } = useUserProfileMenu();
  const openBillingModal = usePaymentStore((state) => state.openBillingModal);

  if (!user) return null;

  const renderDropdownHeader = () => (
    <div className={styles.dropdownHeaderContainer}>
      <div className={styles.userSummaryCard}>
        {isOrg ? (
          <div className={styles.orgLogoWrapper}>
            {avatarPic && !headerImgError ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarPic}
                alt={displayName}
                className={styles.orgLogoImg}
                onError={handleImageError}
              />
            ) : (
              <div className={styles.orgLogoFallback} title={displayName}>
                <Image
                  src={learnyLabsLogo}
                  alt={displayName}
                  width={24}
                  height={24}
                  className={styles.orgLogoIcon}
                />
              </div>
            )}
          </div>
        ) : (
          <div className={styles.userAvatarWrapper}>
            {avatarPic && !headerImgError ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarPic}
                alt={displayName}
                className={styles.userAvatarImg}
                referrerPolicy="no-referrer"
                onError={handleImageError}
              />
            ) : (
              <div className={styles.userAvatarFallback}>
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
        )}

        <div className={styles.userInfoCol}>
          <div className={styles.userNameRow}>
            <span className={styles.userName} title={displayName}>
              {displayName}
            </span>
          </div>
          <span className={styles.userEmail} title={email}>
            {email}
          </span>
          {!isOrg && user.id && (
            <div className={styles.userIdRow}>
              <button
                type="button"
                className={`${styles.idCopyPill} ${copiedId ? styles.idCopyPillSuccess : ''}`}
                onClick={handleCopyUserId}
                title={`User ID: ${user.id} (Click to copy)`}
              >
                <span className={styles.idLabel}>ID</span>
                <span className={styles.idCode}>
                  {user.id.length > 14
                    ? `${user.id.slice(0, 8)}…${user.id.slice(-4)}`
                    : user.id}
                </span>
                {copiedId ? (
                  <Check size={11} className={styles.idCopyCheck} />
                ) : (
                  <Copy size={11} className={styles.idCopyIcon} />
                )}
              </button>
            </div>
          )}
          {isStudent && user.organization && (
            <div className={styles.studentOrgTag}>
              {user.organization.logo_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.organization.logo_url}
                  alt=""
                  className={styles.tagOrgLogo}
                />
              )}
              <span className={styles.tagOrgName}>{user.organization.org_name}</span>
              <span className={styles.tagDot}>•</span>
              <span className={styles.tagRole}>Student</span>
            </div>
          )}
        </div>
      </div>

      <TokenBudgetHeaderCard />
    </div>
  );

  return (
    <>
      <div className={styles.profileSection}>
        <DropdownMenu 
          header={renderDropdownHeader()}
          trigger={(isOpen) => (
            <div className={styles.profileContainer}>
              <TokenArcAvatar
                userPic={avatarPic}
                userName={displayName}
                isOrg={isOrg}
              />
              <div className={`${styles.chevronBadge} ${isOpen ? styles.chevronBadgeOpen : ''}`}>
                <ChevronDown size={12} strokeWidth={3} />
              </div>
            </div>
          )}
          items={[
            { 
              label: 'Profile Settings', 
              icon: <UserIcon size={16} />,
              onClick: openProfileModal,
            },
            {
              label: 'Credits & Billing',
              icon: <CreditCard size={16} />,
              onClick: () => openBillingModal(),
            },
            {
              label: 'Notifications',
              icon: <Bell size={16} />,
              onClick: () => router.push('/notifications'),
            },
            ...(isOrg
              ? [
                  {
                    label: 'Manage Users',
                    icon: <Users size={16} />,
                    onClick: () => router.push('/manage-users'),
                  },
                  {
                    label: 'Student Analytics',
                    icon: <BarChart2 size={16} />,
                    onClick: () => router.push('/analytics'),
                  },
                  {
                    label: 'Organization Settings',
                    icon: <Building2 size={16} />,
                    onClick: openOrgModal,
                  },
                ]
              : []),
            {
              separator: true,
            },
            {
              label: 'Privacy Policy',
              icon: <ShieldCheck size={16} />,
              onClick: () => window.open('/privacy', '_blank'),
            },
            {
              label: 'Terms of Service',
              icon: <FileText size={16} />,
              onClick: () => window.open('/terms', '_blank'),
            },
            {
              label: 'Help & Reports',
              icon: <LifeBuoy size={16} />,
              onClick: openHelpModal,
            },
            {
              label: 'Rate & Review',
              icon: <Star size={16} />,
              onClick: openReviewModal,
            },
            {
              separator: true,
            },
            { 
              label: 'Sign out', 
              icon: <LogOut size={16} />,
              danger: true, 
              onClick: logoutUser,
            }
          ]}
        />
      </div>

      {/* User Profile Modal */}
      <UserProfileModal 
        isOpen={isProfileModalOpen} 
        onClose={closeProfileModal} 
      />

      {/* Dedicated Organization Settings Modal */}
      {isOrg && (
        <OrganizationSettingsModal
          isOpen={isOrgModalOpen}
          onClose={closeOrgModal}
        />
      )}

      {/* Help & Reports Modal */}
      <HelpReportsModal
        isOpen={isHelpModalOpen}
        onClose={closeHelpModal}
        userEmail={email}
      />

      {/* App Review & Rating Modal */}
      <AppReviewModal
        isOpen={isReviewModalOpen}
        onClose={closeReviewModal}
      />

      {/* Global Billing & Transactions Modal */}
      <BillingModal />
    </>
  );
};
