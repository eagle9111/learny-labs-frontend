import { useState } from 'react';
import { useAuthStore } from '@/core/store/authStore';

export const useUserProfileMenu = () => {
  const user = useAuthStore((state) => state.user);
  const logoutUser = useAuthStore((state) => state.logoutUser);

  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isOrgModalOpen, setIsOrgModalOpen] = useState(false);
  const [failedPic, setFailedPic] = useState<string | null>(null);

  const isOrg = !!user?.organization;
  const avatarPic = user?.organization?.logo_url || user?.pic;
  const displayName = user?.organization?.org_name || user?.full_name || 'User';
  const email = user?.email || '';
  const isVerified = user?.organization?.is_verified ?? false;

  const headerImgError = !!avatarPic && failedPic === avatarPic;

  const openProfileModal = () => setIsProfileModalOpen(true);
  const closeProfileModal = () => setIsProfileModalOpen(false);
  const openOrgModal = () => setIsOrgModalOpen(true);
  const closeOrgModal = () => setIsOrgModalOpen(false);

  const handleImageError = () => {
    setFailedPic(avatarPic || null);
  };

  return {
    user,
    isOrg,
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
    logoutUser,
  };
};
