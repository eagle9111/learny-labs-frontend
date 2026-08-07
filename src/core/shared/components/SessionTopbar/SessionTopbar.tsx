import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { UserProfileMenu } from '@/features/user_profile/components/UserProfileMenu/UserProfileMenu';
import styles from './SessionTopbar.module.css';

interface SessionTopbarProps {
  title: string | React.ReactNode;
  subtitle?: string;
  actions?: React.ReactNode;
  onBack?: () => void;
}

export const SessionTopbar: React.FC<SessionTopbarProps> = ({ title, subtitle, actions, onBack }) => {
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
        
        <UserProfileMenu />
      </div>
    </div>
  );
};
