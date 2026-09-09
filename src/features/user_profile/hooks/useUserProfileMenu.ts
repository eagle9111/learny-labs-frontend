import { useState } from 'react';
import { useAuthStore } from '@/core/store/authStore';

export const useUserProfileMenu = () => {
  const user = useAuthStore((state) => state.user);
  const logoutUser = useAuthStore((state) => state.logoutUser);

  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isOrgModalOpen, setIsOrgModalOpen] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [failedPic, setFailedPic] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  const isOrg = user?.role === 'org_owner';
  const isStudent = user?.role === 'student';
  const avatarPic = isOrg ? (user?.organization?.logo_url || user?.pic) : user?.pic;
  const displayName = isOrg
    ? (user?.organization?.org_name || user?.full_name || 'Organization')
    : (user?.full_name || (isStudent ? 'Student' : 'User'));
  const email = user?.email || '';
  const isVerified = isOrg ? (user?.organization?.is_verified ?? false) : false;

  const headerImgError = !!avatarPic && failedPic === avatarPic;

  const openProfileModal = () => setIsProfileModalOpen(true);
  const closeProfileModal = () => setIsProfileModalOpen(false);
  const openOrgModal = () => setIsOrgModalOpen(true);
  const closeOrgModal = () => setIsOrgModalOpen(false);
  const openHelpModal = () => setIsHelpModalOpen(true);
  const closeHelpModal = () => setIsHelpModalOpen(false);
  const openReviewModal = () => setIsReviewModalOpen(true);
  const closeReviewModal = () => setIsReviewModalOpen(false);

  const handleImageError = () => {
    setFailedPic(avatarPic || null);
  };

  const handleCopyUserId = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (user?.id) {
      navigator.clipboard.writeText(user.id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  return {
    user,
    isOrg,
    isStudent,
    avatarPic,
    displayName,
    email,
    isVerified,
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
  };

};
