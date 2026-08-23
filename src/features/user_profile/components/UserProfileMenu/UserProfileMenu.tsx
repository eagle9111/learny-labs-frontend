import React from 'react';
import { LogOut, ChevronDown, User as UserIcon, Building2 } from 'lucide-react';
import Image from 'next/image';
import learnyLabsLogo from '@/assets/logo/learny_labs_icon.png';
import { DropdownMenu } from '@/core/shared/components/DropdownMenu/DropdownMenu';
import { UserProfileModal } from '../UserProfileModal/UserProfileModal';
import { OrganizationSettingsModal } from '../OrganizationSettingsModal/OrganizationSettingsModal';
import { TokenArcAvatar, TokenBudgetHeaderCard } from '../TokenArcAvatar/TokenArcAvatar';
import { useUserProfileMenu } from '../../hooks/useUserProfileMenu';
import styles from './UserProfileMenu.module.css';

export const UserProfileMenu: React.FC = () => {
  const {
    user,
    isOrg,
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
    logoutUser,
  } = useUserProfileMenu();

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
            ...(isOrg
              ? [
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
    </>
  );
};
