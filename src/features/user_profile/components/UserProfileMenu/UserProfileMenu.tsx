import React, { useState } from 'react';
import { useAuthStore } from '@/core/store/authStore';
import { useRouter } from 'next/navigation';
import { LogOut, ChevronDown, User } from 'lucide-react';
import { DropdownMenu } from '@/core/shared/components/DropdownMenu/DropdownMenu';
import { UserProfileModal } from '../UserProfileModal/UserProfileModal';
import { TokenArcAvatar, TokenBudgetHeaderCard } from '../TokenArcAvatar/TokenArcAvatar';
import styles from './UserProfileMenu.module.css';

export const UserProfileMenu = () => {
  const user = useAuthStore((state) => state.user);
  const logoutUser = useAuthStore((state) => state.logoutUser);
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (!user) return null;

  return (
    <>
      <div className={styles.profileSection}>
        <DropdownMenu 
          header={<TokenBudgetHeaderCard />}
          trigger={(isOpen) => (
            <div className={styles.profileContainer}>
              <TokenArcAvatar
                userPic={user.pic}
                userName={user.full_name || 'User'}
              />
              <div className={`${styles.chevronBadge} ${isOpen ? styles.chevronBadgeOpen : ''}`}>
                <ChevronDown size={12} strokeWidth={3} />
              </div>
            </div>
          )}
          items={[
            { 
              label: 'Profile Settings', 
              icon: <User size={16} />,
              onClick: () => setIsModalOpen(true) 
            },
            {
              separator: true
            },
            { 
              label: 'Sign out', 
              icon: <LogOut size={16} />,
              danger: true, 
              onClick: logoutUser 
            }
          ]}
        />
      </div>
      <UserProfileModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </>
  );
};
