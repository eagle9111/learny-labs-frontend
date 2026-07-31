import React from 'react';
import { useAuthStore } from '@/core/store/authStore';
import { LogOut, ArrowLeft } from 'lucide-react';
import { DropdownMenu } from '../DropdownMenu/DropdownMenu';
import styles from './SessionTopbar.module.css';

interface SessionTopbarProps {
  title: string | React.ReactNode;
  subtitle?: string;
  actions?: React.ReactNode;
  onBack?: () => void;
}

export const SessionTopbar: React.FC<SessionTopbarProps> = ({ title, subtitle, actions, onBack }) => {
  const user = useAuthStore((state) => state.user);
  const logoutUser = useAuthStore((state) => state.logoutUser);

  return (
    <div className={styles.topbar}>
      <div className={styles.titleSection}>
        {onBack && (
          <button className={styles.backBtn} onClick={onBack}>
            <ArrowLeft size={20} />
          </button>
        )}
        
        <span className={styles.mobileLogoText}>Learny Labs</span>

        <div className={`${styles.titleWrapper} ${styles.desktopTitleOnly}`}>
          {typeof title === 'string' ? (
            <h1 className={styles.title}>{title}</h1>
          ) : (
            title
          )}
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
      </div>
      <div className={styles.actionsSection}>
        {actions}
        
        {user && (
          <DropdownMenu 
            trigger={
              <div className={styles.profileContainer}>
                <div className={styles.profileMeta}>
                  {user.pic ? (
                    <img src={user.pic} alt="Profile" className={styles.profilePic} />
                  ) : (
                    <div className={styles.profilePicFallback}>
                      {user.full_name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                  )}
                </div>
              </div>
            }
            items={[
              { 
                label: 'Log out', 
                icon: <LogOut size={16} />,
                danger: true, 
                onClick: logoutUser 
              }
            ]}
          />
        )}
      </div>
    </div>
  );
};
